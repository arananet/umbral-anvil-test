"""Run the whole line once without a model before the first paid call.

The last good product plays the builder and a lenient judge plays the panel.
Everything else is real: operator bundle, station isolation, browser replay,
hidden scenarios, project checks, request sizes and budgets. A line that cannot
approve a good product for free cannot approve one for money.
"""
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import threading
from http.server import ThreadingHTTPServer

FIXTURE = "quality/rehearsal"
MARK = "\n<!-- rehearsal -->\n"
SOURCE = "\nCurrent index.html (literal source follows):\n"
FULL = 39000    # bytes: the largest file the builder may deliver is 40000
BYTES_PER_TOKEN = 2.8  # run 28 measured 3.09 on a review, this keeps a tenth in reserve
GATE = 3    # approved, waiting for the owner


def tokens(body):
    """What the provider should count: text, plus one token per 32 pixel patch of each image."""
    import base64
    import io
    from PIL import Image
    total = len(body.get("instructions") or "") / BYTES_PER_TOKEN
    for item in body["input"][0]["content"]:
        if item["type"] == "input_text":
            total += len(item["text"].encode()) / BYTES_PER_TOKEN
        else:
            with Image.open(io.BytesIO(base64.b64decode(item["image_url"].split(",", 1)[1]))) as image:
                total += -(-image.width // 32) * -(-image.height // 32)
    return round(total)


def padded(source):
    """As large as a finished game, so that every station proves it can read one."""
    line = "const ink = (x, y, w) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); };\n"
    room = FULL - len(source.encode()) - 20
    return source + "\n<!--\n" + line * max(0, room // len(line)) + "-->\n"


def answers(fixture):
    """Deterministic station answers. Intake cuts the scope once and the judge refuses the first build, so the correction paths run too."""
    from anvil import iteration, review_contract
    rounds, pending, asked_intake = [], [], []

    def answer(station, body):
        task = body["input"][0]["content"][0]["text"]
        if station == "intake":
            value = json.loads((fixture / "intake.json").read_text())
            asked_intake.append(1)
            if len(asked_intake) == 1:
                # What a real intake answered in run 53192717959. The owner approved the whole scope.
                value["intake_outcome"] = dict(
                    outcome="rescoped", reasons=["The requested full game spans multiple features."] * 3,
                    rescoped_description="Implement one original canvas route screen with Spanish controls. " * 3)
            return value
        if station == "spec-writer":
            return json.loads((fixture / "craft.json").read_text())
        if station == "test-writer":
            return dict(journey=json.loads((fixture / "journey.json").read_text()),
                        tests=(fixture / "spec.js").read_text())
        if station == "builder":
            value = dict(report="Rehearsal with the last good product. window.__umbral telemetry kept.")
            if SOURCE not in task:
                return dict(value, source=padded((fixture / "index.html").read_text()) + MARK)
            change = bool(pending) and MARK in task
            pending.clear()
            value["edits"] = [dict(before=MARK, after="\n")] if change else []
            if "Inspection inputs: " not in task and MARK not in task:
                # The run starts from a delivered product: the first build improves it.
                source = task.split(SOURCE, 1)[1]
                tail = next(source[-n:] for n in range(20, len(source)) if source.count(source[-n:]) == 1)
                value["edits"] = [dict(before=tail, after=tail + MARK)]
            if "Inspection inputs: " in task:
                manifest = json.loads(task.split("Inspection inputs: ", 1)[1].splitlines()[0])
                manifest["trace"] = manifest["source"]
                value["inspection"] = iteration.example(manifest)
                value["inspection"]["changes"] = ["index.html: rehearsal mark removed"] if change else []
            return value
        if station == "visual_judge":
            asked = json.loads(task)
            rounds.append(1)
            score = 7 if len(rounds) == 1 else 9
            pending.extend([1] if score == 7 else [])
            size = len(asked["rubric"]) + len(asked["components"])
            return dict(rows=[[name, "rehearsal", [score] * size] for name in asked["frames"]],
                        notes={name: ["rehearsal", "no model", "none"] for name in asked["components"]})
        return review_contract.example(station, review_contract.packet_paths(task))
    return answer


def rehearse(project, root, budget_for, order_file, timeout=900):
    """Raise ValueError naming the station that would have stopped the paid run."""
    import astra_budget as broker
    import anvil
    fixture = project / FIXTURE
    if not fixture.is_dir():
        raise ValueError(f"Rehearsal needs the last good product in {FIXTURE}")
    answer, sizes, oversized = answers(fixture), [], []

    def send(station, body):
        size, need = len(broker.request_body(body)), tokens(body)
        sizes.append((station, size, need))
        attested = (budget.profile.get("stations") or {}).get(station, {}).get("max_input_tokens")
        if attested and need > attested:
            oversized.append(f"{station} would use about {need} input tokens, its contract admits {attested}")
        response = dict(output=[dict(type="message", content=[
            dict(type="output_text", text=json.dumps(answer(station, body)))])],
            usage=dict(input_tokens=100, output_tokens=100, total_tokens=200))
        return b"data: " + json.dumps(dict(type="response.completed", response=response)).encode() + b"\n\n"

    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp).resolve()
        copy, private = work / "product", work / "operator"
        subprocess.run(["git", "clone", "--no-local", "--quiet", str(project), str(copy)], check=True,
                       capture_output=True)
        factory = Path(anvil.__file__).resolve().parents[1]
        shutil.copytree(factory / "pipelines", copy / ".anvil-factory/pipelines")
        shutil.rmtree(copy / "runs", ignore_errors=True)
        shutil.copytree(root, private, ignore=shutil.ignore_patterns("*ledger*"))
        private.chmod(0o700)
        budget = budget_for(work / "ledger.json")
        with ThreadingHTTPServer(("127.0.0.1", 0), broker.Handler) as server:
            server.budget, server.send = budget, send
            threading.Thread(target=server.serve_forever, daemon=True).start()
            env = dict(os.environ, ANVIL_PRODUCTION="1", ANVIL_POLICY_DIR=str(private),
                       ANVIL_CONTROLLER=budget.control, ANVIL_BROKER=f"http://127.0.0.1:{server.server_port}",
                       PYTHONPATH=str(factory))
            try:
                code = subprocess.run([sys.executable, "-m", "anvil.cli", "run", ".", "--pipeline",
                                       str(factory / "pipelines/sdlc-default.json"), "--work-order", str(order_file),
                                       "--base-ref", "HEAD", "--execute"], cwd=copy, env=env, timeout=timeout,
                                      capture_output=True, text=True).returncode
            except subprocess.TimeoutExpired:
                raise ValueError(f"Rehearsal did not finish in {timeout} s") from None
            finally:
                server.shutdown()
        found = next(iter((copy / "runs").glob("*/report.json")), None)
        report = json.loads(found.read_text()) if found else {}
        keep = os.environ.get("ANVIL_REHEARSAL_KEEP")
        if keep and found:
            shutil.copytree(found.parent, keep, dirs_exist_ok=True)
    if oversized:
        raise ValueError("Rehearsal stopped before spending: " + "; ".join(sorted(set(oversized)))[:600])
    if code == GATE and not budget.stop and report.get("verdict") == "approved":
        return sizes
    bad = [f"{s['station']}: {s.get('detail')}" for s in report.get("steps", [])
           if s.get("status") in ("failed", "budget_exceeded", "error", "timeout")]
    hidden = (report.get("outcome") or {}).get("attempts") or [{}]
    if hidden[-1].get("holdouts") == "fail":
        bad.append("a hidden scenario refuses the last good product")
    raise ValueError(f"Rehearsal stopped before spending, verdict {report.get('verdict', 'none')}: "
                     + ("; ".join(bad) or str(budget.stop or report.get("termination_reason") or f"exit {code}"))[:600])
