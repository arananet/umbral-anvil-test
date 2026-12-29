"""Umbral #1 operator material and conditional ledger writes for hosted runners."""
import base64
from contextlib import closing
import hashlib
import secrets
import sqlite3
import json
import os
from pathlib import Path
import tempfile

from anvil.model import WorkOrder
from anvil.outcomes import OutcomePolicy
from anvil.pipeline import load_pipeline
from anvil.production import preflight, visual_budget

ORDER = "wo-gh-1"
PREFIX = "umbral/" + ORDER + "/"
LIMIT = 12 * 1024 * 1024


def read_object(client, bucket, key):
    obj = client.get_object(Bucket=bucket, Key=PREFIX + key)
    data = obj["Body"].read(LIMIT + 1)
    if len(data) > LIMIT:
        raise ValueError("Operator object exceeds size limit")
    return data, obj["ETag"]


class RemoteLedger:
    """One key per order, independent of branch, run ID and profile changes."""
    def __init__(self, client, bucket):
        self.client = client
        self.bucket = bucket
        self.etag = None

    def restore(self, path):
        data, self.etag = read_object(self.client, self.bucket, "ledger.json")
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
        # Unique payloads prevent a stale ETag matching an identical re-write.
        data = json.dumps(dict(order=ORDER, version=secrets.token_hex(16), files=files,
                               ledger=base64.b64encode(path.read_bytes()).decode())).encode()
        if len(data) > LIMIT:
            raise ValueError("Ledger exceeds size limit")
        condition = {"IfMatch": self.etag} if self.etag else {"IfNoneMatch": "*"}
        result = self.client.put_object(Bucket=self.bucket, Key=PREFIX + "ledger.json",
                                        Body=data, **condition)
        self.etag = result["ETag"]
        if not self.etag:
            raise ValueError("Storage did not confirm the checkpoint")


def materialize(project, root, raw, digest):
    """The operator explicitly pins every executable and the private scenarios."""
    if not digest or hashlib.sha256(raw).hexdigest() != digest:
        raise ValueError("Unapproved operator bundle")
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
    anchor = project / "design/reference/umbral.jpg"
    if not anchor.resolve().is_relative_to(project.resolve()):
        raise ValueError("Reference outside project")
    (root / "anchor.jpg").write_bytes(anchor.read_bytes())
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


def provision(order):
    import boto3
    from botocore.config import Config
    from astra_station import UNIFIED_BASE_URL

    if order != ORDER:
        raise ValueError("Only Umbral #1 is configured")
    account = UNIFIED_BASE_URL.split("/accounts/")[1].split("/")[0]
    bucket = os.environ.pop("ANVIL_R2_BUCKET")
    access = os.environ.pop("ANVIL_R2_KEY_ID")
    secret = os.environ.pop("ANVIL_R2_SECRET")
    digest = os.environ.pop("ANVIL_OPERATOR_SHA256")
    if not all((access, secret, digest, bucket)):
        raise ValueError("Missing Cloudflare operator configuration")
    client = boto3.client("s3", endpoint_url=f"https://{account}.r2.cloudflarestorage.com",
                          region_name="auto", aws_access_key_id=access, aws_secret_access_key=secret,
                          config=Config(retries={"total_max_attempts": 1}, connect_timeout=5,
                                        read_timeout=15, request_checksum_calculation="when_required"))
    project = Path.cwd().resolve()
    root = Path(tempfile.mkdtemp(prefix="operator-", dir=os.environ["RUNNER_TEMP"])).resolve()
    if root.is_relative_to(project):
        raise ValueError("Unsafe operator storage")
    data, _ = read_object(client, bucket, "operator.json")
    materialize(project, root, data, digest)
    os.environ["ANVIL_POLICY_DIR"] = str(root)
    return RemoteLedger(client, bucket)
