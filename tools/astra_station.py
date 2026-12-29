#!/usr/bin/env python3
"""ANVIL executed station wrapper for GPT-6 Astra stations (Codex runtime).

ANVIL's command executor calls this script through the dispatcher as:

    python3 tools/astra_station.py {packet} {output} {model} {station}

Two kinds of stations run here, per the ANVIL model policy (design
stations on Astra):

- builder: the UI builder station. Codex runs with full access
  (--dangerously-bypass-approvals-and-sandbox) at the repository root and
  edits the tree directly, the same trust posture the Claude stations in
  this workflow already run with (--dangerously-skip-permissions).
- reviewer-design (any station id starting with "reviewer"): a design
  reviewer. Codex also runs with full access at the CLI level (see the
  sandbox note below), so read only is NOT enforced by Codex here. This
  wrapper enforces it instead: it fingerprints the working tree before
  and after the reviewer run (git status porcelain plus a sha256 of every
  tracked file's contents) and fails the station loudly, recording the
  changed paths, if anything differs. Its prompt carries the same review
  JSON output contract that tools/claude_station.py appends for its
  reviewers, so the runner can parse the review.

Sandbox note (repaired after run 40799301315): Codex's sandbox is
bubblewrap, and bubblewrap cannot run on GitHub hosted runners. In that
run both Astra stations executed the model but every command inside the
station died with "bwrap: loopback: Failed RTM_NEWADDR: Operation not
permitted". The builder therefore changed nothing (no design/DESIGN.md,
no src diff) and reviewer-design judged from the packet alone; the five
reviewers correctly rejected the empty change. The Claude stations never
hit this because Claude Code does not sandbox its commands on this
workflow. So both Codex modes now run without bubblewrap: the builder
with full access by design, and the reviewer with full access at the CLI
level but read only enforced by this wrapper's before and after diff,
which is a verification, not a sandbox, and is documented as such.

The workflow launches ANVIL under tools/astra_budget.py. Only that broker
receives the Cloudflare credential. Codex connects to the local Responses
endpoint using a per-dispatch session key. See docs/astra-budget.md for
the required provider guarantees, budget variables and threat model.

Historical routing notes follow. The wrapper no longer connects directly.

Why the unified endpoints and not the gateway's classic provider
endpoints: the first Codex wiring pointed at the classic provider endpoint
(gateway.ai.cloudflare.com/v1/<account>/<gateway>/openai). In GitHub
Actions (runs 40784202699, 40784209336, 40784825553 and 40785786103,
2026-10-28) OpenAI answered 401 "Missing bearer token or basic
authentication in header": the classic provider endpoint family requires a
stored provider key (BYOK) on the gateway and does NOT fall back to
Cloudflare Unified Billing, and this gateway holds no OpenAI provider key.
The unified /ai endpoint family on api.cloudflare.com DOES serve
Cloudflare managed credentials, so Unified Billing applies there. Proven
by direct API test on 2026-10-28 before this rewiring: POST
/accounts/<account>/ai/v1/responses with the header cf-aig-gateway-id and
an account API token as bearer returned HTTP 200, model
"openai/gpt-6-astra", exact reply ASTRA_OK; the same held for
/ai/v1/chat/completions. The dedicated token above passed the identical
ASTRA_OK test at minting time (after allowing for account token
propagation, which takes on the order of tens of seconds). The workflow's
Astra smoke gate remains the end to end proof on every run.

Why not OpenCode, which was wired before Codex: two genuine attempts in
GitHub Actions failed in the AI SDK provider layer. With
@ai-sdk/openai-compatible against the gateway /compat endpoint, OpenAI
rejected the request: "Unsupported parameter: 'max_tokens' is not
supported with this model. Use 'max_completion_tokens' instead." With
@ai-sdk/openai against the provider endpoint, the request reached OpenAI
without a usable Authorization header. Codex builds its own request and
current Codex no longer offers a chat completions wire API, so the
Responses route is the Codex route.

Failure evidence (fixed after run 40798165871): the first executed run of
work order wo-gh-1 lost the builder station to an unhandled traceback at
this wrapper's tempfile.TemporaryDirectory context for the Codex home, and
ANVIL's command executor truncates captured stderr to 500 chars, so the
exact exception was unrecoverable from the run record. This version
therefore: creates the Codex home with tempfile.mkdtemp and never deletes
it here (CI runners are ephemeral); captures Codex's full stdout and
stderr to a sidecar evidence file next to the station output
(<output>.codex.txt; the .txt suffix matters because this repo's
.gitignore eats *.log, which silently dropped the .codex.log sidecars
from the evidence commits), which the workflow commits with the run
evidence;
always writes the station output file, on failure with the failure detail
in it; and catches any unexpected exception in the wrapper itself,
recording the full traceback in the sidecar and the output file before
exiting nonzero. A station counts as executed when Codex exits 0 and, for
the builder, produced a final message or changed the working tree; for a
reviewer, produced a final message. There is no fallback model: if Astra
cannot run, this wrapper fails and the run reports it.
"""

from __future__ import annotations

import hashlib
import http.client
from urllib.parse import urlsplit
import json
import os
import subprocess
import sys
import tempfile
import traceback
from pathlib import Path

# ANVIL configured model -> model string Codex sends to the endpoint.
# Arena: gpt-6.3-astra is the Phase 2 model under test (see
# brain/decisions/0001-phase2-astra-exception.md). gpt-6-astra stays
# mapped because the Sentia provenance of this wrapper used it.
MODEL_MAP = {
    "gpt-6-astra": "openai/gpt-6-astra",
    "gpt-6.3-astra": "openai/gpt-6.3-astra",
}

UNIFIED_BASE_URL = (
    "https://api.cloudflare.com/client/v4/accounts/"
    "693ae9c587f1f2c34328bb47447366b0/ai/v1"
)

GATEWAY_ID = "arananet-ai-gateway"

CONFIG_TEMPLATE = """model = "{model}"
model_provider = "cloudflare"
web_search = "disabled"
[model_providers.cloudflare]
name = "Cloudflare Unified AI (AI Gateway: {gateway_id})"
base_url = "{base_url}"
env_key = "ANVIL_SESSION"
request_max_retries = 0
stream_max_retries = 0
stream_idle_timeout_ms = 650000
supports_websockets = false
wire_api = "responses"
http_headers = {{ "cf-aig-gateway-id" = "{gateway_id}" }}
"""

TIMEOUT_SECONDS = 3300

# The review output contract, identical to the suffix tools/claude_station.py
# appends for its reviewer stations (the factory docs/EXECUTION.md contract).
REVIEW_SUFFIX = (
    "\n\n## Output contract\n\n"
    "Return one JSON object. The wrapper saves the review file after the read-only check. Include all additional packet requirements such as quality, compliance, evidence and transition scores. Base fields:\n"
    '{"station": "<your station id>", "verdict": "pass", "findings": ["..."]}\n'
    "The verdict must be one of: pass, fail, changes_requested. "
    "Findings must be concrete and checkable against the spec, the code and the tests.\n"
)


def worktree_snapshot(exclude: set) -> dict:
    """Fingerprint the working tree for the reviewer read only check.

    Combines git status porcelain (catches new, deleted and renamed
    paths, tracked or not) with a sha256 of every tracked file's
    contents (catches in place edits that keep the same status letter).
    Paths in exclude (the station output and its sidecar, both owned by
    this wrapper) are left out so the wrapper never trips on itself.
    """
    snap = {}
    status = subprocess.run(
        ["git", "status", "--porcelain"], capture_output=True, text=True
    )
    entries = []
    for line in status.stdout.splitlines():
        if any(ex in line for ex in exclude):
            continue
        entries.append(line)
    snap["__status__"] = "\n".join(sorted(entries))
    listed = subprocess.run(["git", "ls-files"], capture_output=True, text=True)
    for rel in listed.stdout.splitlines():
        if rel in exclude:
            continue
        try:
            with open(rel, "rb") as handle:
                snap[rel] = hashlib.sha256(handle.read()).hexdigest()
        except OSError:
            snap[rel] = "<unreadable>"
    return snap


def snapshot_changes(before: dict, after: dict) -> list:
    """Human readable list of what differs between two snapshots."""
    changed = []
    for key in sorted(set(before) | set(after)):
        if before.get(key) == after.get(key):
            continue
        if key == "__status__":
            before_lines = set(before.get(key, "").splitlines())
            after_lines = set(after.get(key, "").splitlines())
            for line in sorted(after_lines - before_lines):
                changed.append("git status: " + line)
            for line in sorted(before_lines - after_lines):
                changed.append("git status (gone): " + line)
        else:
            changed.append(key)
    return changed


def save_review(output_path, station, text):
    """Persist the exact reviewer response. The factory validates the full contract."""
    output = Path(output_path)
    if output.name != station + ".output.md" or Path(station).name != station:
        raise ValueError("Unexpected review output path")
    with output.with_name(station + ".review.json").open("x", encoding="utf-8") as artifact:
        artifact.write(text)


def broker(route, body):
    address = urlsplit(os.environ["ANVIL_BROKER"])
    if address.hostname != "127.0.0.1" or not address.port:
        raise ValueError("Invalid budget broker")
    conn = http.client.HTTPConnection(address.hostname, address.port, timeout=660)
    try:
        conn.request("POST", route, json.dumps(body),
                     {"Authorization": "Bearer " + os.environ["ANVIL_CONTROLLER"]})
        resp = conn.getresponse()
        if resp.status != 200:
            raise ValueError("Astra budget broker refused dispatch")
        return json.loads(resp.read())
    finally:
        conn.close()


def finish_meter(key):
    receipt = broker("/finish", {"key": key})
    stop = receipt["stopped"]
    data = {"schema": "anvil/usage@1", "usage": receipt["usage"],
            "attempts": [{"status": "budget_exceeded" if stop else "completed", "reason": stop}]}
    Path(os.environ["ANVIL_USAGE_PATH"]).write_text(json.dumps(data))
    if stop or not receipt["usage"]:
        raise ValueError(stop or "Missing provider usage")


def main() -> int:
    if len(sys.argv) not in (4, 5):
        print("usage: astra_station.py <packet> <output> <model> [station]", file=sys.stderr)
        return 64
    packet_path, output_path, configured_model = sys.argv[1], sys.argv[2], sys.argv[3]
    station = sys.argv[4] if len(sys.argv) == 5 else "unknown"
    reviewer = station.startswith("reviewer")
    sidecar_path = output_path + ".codex.txt"

    def fail(code: int, detail: str) -> int:
        # The station output file always exists after this wrapper runs, so
        # the run record shows the failure instead of an empty step; the
        # sidecar keeps the untruncated evidence.
        print(detail, file=sys.stderr)
        try:
            with open(output_path, "w", encoding="utf-8") as handle:
                handle.write(detail.rstrip() + "\n")
        except OSError:
            pass
        try:
            with open(sidecar_path, "a", encoding="utf-8") as handle:
                handle.write("\n[astra wrapper failure]\n" + detail.rstrip() + "\n")
        except OSError:
            pass
        return code

    try:
        if os.path.exists(output_path):
            os.unlink(output_path)
        with open(packet_path, encoding="utf-8") as handle:
            packet = handle.read()
        lines = packet.splitlines()
        task = "\n".join(lines[1:]).strip() if lines else packet.strip()
        if not task:
            return fail(65, "astra wrapper: empty task in packet")
        gateway_model = MODEL_MAP.get(configured_model)
        if gateway_model is None:
            return fail(
                6,
                f"astra wrapper: no gateway mapping for configured model {configured_model!r}; "
                "refusing to substitute another model",
            )
        if not all(os.environ.get(k) for k in ("ANVIL_BROKER", "ANVIL_CONTROLLER", "ANVIL_USAGE_PATH")):
            return fail(5, "Astra requires a funded broker and usage sidecar")

        if reviewer:
            prompt = (
                "You are executing an ANVIL reviewer station packet inside this "
                "repository. You are read only: inspect the files the packet "
                "refers to, judge the work against the packet, and do not "
                "change anything. The wrapper verifies the tree is unchanged "
                "after your run and fails this station if it is not.\n\n"
                + task
                + REVIEW_SUFFIX
            )
        else:
            prompt = (
                "You are executing an ANVIL station packet inside this repository. "
                "Follow the packet exactly, edit the files it asks for, and finish "
                "with a brief plain text summary of what you changed.\n\n"
                + task
            )

        env = dict(os.environ)
        for key in ("ANVIL_CONTROLLER", "ANVIL_USAGE_PATH", "CF_AI_API_TOKEN", "OPENAI_API_KEY"):
            env.pop(key, None)
        # mkdtemp, and deliberately no cleanup here: the context manager
        # form is what crashed the first executed run, and CI runners are
        # ephemeral, so leaving the home behind costs nothing and can
        # never delete evidence mid run.
        codex_home = tempfile.mkdtemp(prefix="anvil-codex-home-")
        with open(os.path.join(codex_home, "config.toml"), "w", encoding="utf-8") as handle:
            handle.write(
                CONFIG_TEMPLATE.format(
                    model=gateway_model, base_url=env["ANVIL_BROKER"], gateway_id=GATEWAY_ID
                )
            )
        env["CODEX_HOME"] = codex_home
        last_message = os.path.join(codex_home, "last-message.txt")
        # No bubblewrap: it cannot run on GitHub hosted runners (see the
        # sandbox note at the top). Both modes run Codex with full access;
        # for reviewers, read only is enforced by the snapshot check below.
        command = [
            "codex", "exec",
            "--skip-git-repo-check",
            "--dangerously-bypass-approvals-and-sandbox",
            "--output-last-message", last_message,
            prompt,
        ]
        before = None
        if reviewer:
            exclude = {os.path.relpath(output_path), os.path.relpath(sidecar_path)}
            before = worktree_snapshot(exclude)
        env["ANVIL_SESSION"] = broker("/start", {"station": station})["key"]
        try:
            try:
                proc = subprocess.run(
                    command, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                    stderr=subprocess.STDOUT, text=True, timeout=TIMEOUT_SECONDS, env=env,
                )
            finally:
                finish_meter(env["ANVIL_SESSION"])
        except FileNotFoundError:
            return fail(5, "astra wrapper: codex CLI not found on PATH")
        except subprocess.TimeoutExpired as exc:
            partial = exc.output if isinstance(exc.output, str) else ""
            try:
                with open(sidecar_path, "w", encoding="utf-8") as handle:
                    handle.write(partial)
            except OSError:
                pass
            return fail(
                4,
                f"astra wrapper: codex timed out after {TIMEOUT_SECONDS}s; "
                f"partial output is in {sidecar_path}",
            )

        # Full untruncated Codex output becomes run evidence next to the
        # station output, so no failure can hide behind the executor's
        # 500 char stderr truncation again.
        try:
            with open(sidecar_path, "w", encoding="utf-8") as handle:
                handle.write(proc.stdout or "")
        except OSError:
            pass

        if reviewer and before is not None:
            changed = snapshot_changes(before, worktree_snapshot(exclude))
            if changed:
                return fail(
                    8,
                    f"astra wrapper: reviewer station {station} violated read only: "
                    "the working tree changed during the reviewer run. Read only "
                    "for Astra reviewers is enforced by this wrapper's before and "
                    "after worktree diff (git status plus tracked file hashes), "
                    "not by the Codex sandbox, which cannot run on GitHub hosted "
                    "runners. Changed paths:\n"
                    + "\n".join(changed)
                    + f"\nFull codex output is in {sidecar_path}",
                )

        text = ""
        if os.path.exists(last_message):
            with open(last_message, encoding="utf-8") as handle:
                text = handle.read().strip()

        if proc.returncode != 0:
            return fail(
                2,
                f"astra wrapper: codex exited {proc.returncode} for station {station}; "
                f"the full codex output is in {sidecar_path}; tail:\n"
                + (proc.stdout or "")[-3000:],
            )
        if reviewer:
            if not text:
                return fail(
                    3,
                    "astra wrapper: reviewer codex run produced no final message; "
                    f"full output is in {sidecar_path}",
                )
        else:
            status = subprocess.run(
                ["git", "status", "--porcelain"], capture_output=True, text=True
            )
            tree_changed = bool(status.stdout.strip())
            if not text and not tree_changed:
                return fail(
                    3,
                    "astra wrapper: codex produced no final message and no working tree "
                    f"change; full output is in {sidecar_path}",
                )
        if reviewer:
            save_review(output_path, station, text)
        body = text or "(codex changed the working tree without a final message)"
        provenance = json.dumps({"model": configured_model, "runtime": "codex"})
        with open(output_path, "w", encoding="utf-8") as handle:
            handle.write(body.rstrip() + "\n\n" + provenance + "\n")
        return 0
    except Exception:
        # Never die with a bare traceback the executor would truncate:
        # record the full exception in the sidecar and the output file.
        detail = (
            f"astra wrapper: unhandled exception in station {station}:\n"
            + traceback.format_exc()
        )
        try:
            with open(sidecar_path, "w", encoding="utf-8") as handle:
                handle.write(detail)
        except OSError:
            pass
        return fail(70, detail)


if __name__ == "__main__":
    raise SystemExit(main())
