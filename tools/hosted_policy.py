"""Umbral #1 operator material and conditional ledger writes for hosted runners."""
import base64
from contextlib import closing
import hashlib
import secrets
import re
import subprocess
import sqlite3
import json
import os
import re
from pathlib import Path
import tempfile

from anvil.model import WorkOrder
from anvil.outcomes import OutcomePolicy
from anvil.pipeline import load_pipeline
from anvil.production import preflight, visual_budget

ORDER = "wo-gh-1"
PREFIX = "umbral/" + ORDER + "/"
LIMIT = 12 * 1024 * 1024


class GitHubStore:
    """Use a private repository and compare the previous file SHA on every PUT."""
    def __init__(self, repo, token, branch="main"):
        if not re.fullmatch(r"[\w-]+/[\w.-]+", repo, re.ASCII) or not token:
            raise ValueError("Missing GitHub operator repository or credential")
        self.repo = repo
        self.token = token
        self.branch = branch
        metadata = self.api("")
        if metadata.get("private") is not True or metadata["full_name"].lower() != repo.lower():
            raise ValueError("Expected the designated private operator repository")

    def api(self, suffix, payload=None):
        args = ["/usr/bin/gh", "api", "repos/" + self.repo + suffix]
        if payload is not None:
            args.extend(["--method", "PUT", "--input", "-"])
        result = subprocess.run(args, input=json.dumps(payload).encode() if payload is not None else b"",
                                env={"GH_TOKEN": self.token, "GH_HOST": "github.com",
                                     "PATH": "/usr/bin:/bin", "HOME": "/nonexistent"},
                                cwd="/", capture_output=True, timeout=45)
        if result.returncode:
            raise OSError("GitHub refused operator storage access or a conditional write")
        return json.loads(result.stdout)

    def read(self, key):
        obj = self.api("/contents/" + PREFIX + key + "?ref=" + self.branch)
        if obj["type"] != "file" or obj["size"] > LIMIT:
            raise ValueError("Invalid operator object")
        sha = obj["sha"]
        if obj["encoding"] == "none":
            obj = self.api("/git/blobs/" + sha)
        if obj["encoding"] != "base64" or obj["sha"] != sha:
            raise ValueError("Unexpected GitHub object")
        data = base64.b64decode(obj["content"].replace("\n", ""), validate=True)
        if len(data) != obj["size"] or len(data) > LIMIT:
            raise ValueError("Incomplete GitHub object")
        return data, sha

    def write(self, data, previous):
        payload = dict(message="Checkpoint Umbral #1 [skip ci]", branch=self.branch,
                       content=base64.b64encode(data).decode())
        if previous:
            payload["sha"] = previous
        result = self.api("/contents/" + PREFIX + "ledger.json", payload)
        sha = result["content"]["sha"]
        if not sha or sha == previous:
            raise ValueError("GitHub did not acknowledge a new ledger version")
        return sha


class RemoteLedger:
    """One key per order, independent of branch, run ID and profile changes."""
    def __init__(self, client):
        self.client = client
        self.sha = None

    def restore(self, path):
        data, self.sha = self.client.read("ledger.json")
        snapshot = json.loads(data)
        if snapshot["order"] != ORDER:
            raise ValueError("Wrong operator snapshot")
        for name, value in snapshot["files"].items():
            if name not in ("charges.sqlite", ORDER + ".checkpoint"):
                raise ValueError("Unexpected recovery file")
            with (path.parent / name).open("xb") as stream:
                stream.write(base64.b64decode(value, validate=True))
        with path.open("xb") as stream:
            stream.write(base64.b64decode(snapshot["ledger"], validate=True))

    def checkpoint(self, path):
        files = {}
        checkpoint = path.parent / (ORDER + ".checkpoint")
        if checkpoint.is_file():
            files[checkpoint.name] = base64.b64encode(checkpoint.read_bytes()).decode()
        database = path.parent / "charges.sqlite"
        if database.is_file():
            with closing(sqlite3.connect(database)) as db:
                files[database.name] = base64.b64encode(db.serialize()).decode()
        # Unique payloads prevent a stale file SHA matching an identical re-write.
        data = json.dumps(dict(order=ORDER, version=secrets.token_hex(16), files=files,
                               ledger=base64.b64encode(path.read_bytes()).decode())).encode()
        if len(data) > LIMIT:
            raise ValueError("Ledger exceeds size limit")
        self.sha = self.client.write(data, self.sha)


def materialize(project, root, raw, digest):
    """The operator explicitly pins every executable and the private scenarios."""
    if not digest or hashlib.sha256(raw).hexdigest() != digest:
        raise ValueError(f"Unapproved operator bundle: ANVIL_OPERATOR_SHA256 is {str(digest or 'unset')[:12]} "
                         f"and the stored bundle is {hashlib.sha256(raw).hexdigest()[:12]}")
    bundle = json.loads(raw)
    policy = bundle["policy"]
    if policy["isolated_runtime"].get("isolation_verified") is not True or policy.get("metered_gateway"):
        raise ValueError("An isolated broker launcher is required")
    if policy["isolated_runtime"]["launcher"] != "launcher" or policy["probe"] != "probe":
        raise ValueError("Unexpected operator paths")
    if policy["visual"]["judge"] != "judge" or policy["release_adapter"] != "release":
        raise ValueError("Unexpected assessment or release adapter")
    if policy["visual"]["reference"] != "anchor.jpg":
        raise ValueError("Unexpected reference")
    for name in ("launcher", "probe", "judge", "release"):
        source = bundle[name]
        if not source.startswith("#!") or not source.strip().partition("\n")[2].strip():
            raise ValueError("Missing operator program")
        with (root / name).open("x") as f:
            f.write(source)
        (root / name).chmod(0o700)
    def reference(name, target):
        source = project / "design/reference" / name
        if source.is_symlink() or not source.resolve().is_relative_to(project.resolve()):
            raise ValueError("Reference outside project")
        (root / target).write_bytes(source.read_bytes())

    scenes = policy["visual"].get("scenes") or {}
    reference("scenes/390x844-changed.jpg" if scenes else "umbral.jpg", "anchor.jpg")
    for identity, scene in scenes.items():
        name = identity.replace("/", "-") + ".jpg"
        if not re.fullmatch(r"[0-9]+x[0-9]+/[a-z]+", identity) or scene["reference"] != "scene-" + name:
            raise ValueError("Unexpected reference scene")
        reference("scenes/" + name, scene["reference"])  # the policy pins its digest
    (root / (ORDER + ".json")).write_text(json.dumps(policy, sort_keys=True))
    settings = json.loads((project / "anvil.yaml").read_text())
    order = WorkOrder.from_dict(json.loads((project / "work-orders/issue-1.json").read_text()))
    if order.id != ORDER:
        raise ValueError("Unexpected order")
    control = OutcomePolicy(project.resolve(), root.resolve(), ORDER)
    stages = load_pipeline(project / ".anvil-factory/pipelines/sdlc-default.json").topological_order()
    preflight(control, stages, True, order)
    visual_budget(control, settings["servable"])
    return control


def require_reviewed_meter(client, raw_profile):
    """Actions fixes its variables when a run is created. Refuse a stale profile
    before spending, not when a reviewer exceeds it."""
    data, _ = client.read("meter.json")
    if json.loads(data) != json.loads(raw_profile):
        raise ValueError("ASTRA_METER_PROFILE differs from the reviewed meter.json in the operator repository")


def provision(order):
    if order != ORDER:
        raise ValueError("Only Umbral #1 is configured")
    repo = os.environ.pop("ANVIL_OPERATOR_REPO")
    token = os.environ.pop("ANVIL_OPERATOR_TOKEN")
    digest = os.environ.pop("ANVIL_OPERATOR_SHA256")
    if not digest or repo.lower() == os.environ["GITHUB_REPOSITORY"].lower():
        raise ValueError("A separate operator repository and approved bundle are required")
    client = GitHubStore(repo, token)
    project = Path.cwd().resolve()
    root = Path(tempfile.mkdtemp(prefix="operator-", dir=os.environ["RUNNER_TEMP"])).resolve()
    if root.is_relative_to(project):
        raise ValueError("Unsafe operator storage")
    data, _ = client.read("operator.json")
    materialize(project, root, data, digest)
    os.environ["ANVIL_POLICY_DIR"] = str(root)
    return RemoteLedger(client)
