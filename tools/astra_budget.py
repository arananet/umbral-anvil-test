"""Run one ANVIL line behind a fail-closed Responses API budget broker."""
import hashlib
import http.client
import json
import os
from pathlib import Path
import secrets
import subprocess
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from astra_station import UNIFIED_BASE_URL, GATEWAY_ID

MODEL = "openai/gpt-6.3-astra"
from anvil.executor import TRANSIENT_HTTP
from anvil.metering import Ledger, ProviderLost, RequestRefused, positive, request_body, verified_bound

ROUTE = UNIFIED_BASE_URL + "/responses#" + GATEWAY_ID


def station_bound(profile, station, rates, size):
    if "stations" in profile:
        if profile.get("verified") is not True:
            raise ValueError("Station contracts require owner verification")
        profile = profile["stations"][station]
    return verified_bound(profile, ROUTE, MODEL, rates, size)


def validate_profile(profile, budget):
    if "stations" not in profile:
        station_bound(profile, None, budget.rates, 1)
        return
    entries = profile["stations"]
    if not isinstance(entries, dict) or not entries or entries.keys() - budget.parts.keys():
        raise ValueError("Invalid station map")
    for station in entries:
        station_bound(profile, station, budget.rates, 1)


MAX_CENTS = 2000
# Must equal REVIEW_OUTPUT in the operator's launcher. Run 26 lost its tests
# review twice at 1536 tokens, and design and UX answered within 6% of 3072.
PANEL_OUTPUT = {"reviewer-" + role: 4608 if role in ("design", "ux", "tests") else 1024
                for role in ("design", "tests", "ux", "security", "architecture", "spec")}
VISUAL_OUTPUT = 1536
VISUAL_CENTS = 25
VISUAL_INPUT = 9600


def visual_contract(profile):
    entry = profile["stations"]["visual_judge"]
    if (entry.get("max_input_tokens") != VISUAL_INPUT
            or entry.get("planned_output_tokens") != VISUAL_OUTPUT
            or entry.get("max_request_bytes") != 32 * 1024**2
            or entry.get("scope") != "umbral-replay-high-v1"
            or entry.get("verified") is not True or profile.get("verified") is not True
            or len(entry["receipts"]) < 3
            or not all(row.get("high_detail_images") == 11 for row in entry["receipts"])):
        raise ValueError("Attested eleven-image visual coverage required")
    return entry


def funded_plan(profile, policy, cfg, rates, resume=False):
    from anvil.production import dispatches, funding
    fees = policy["fixed_fee_cents"]
    sizes = cfg.get("servable", {}).get("breakpoints")
    attempts = policy.get("builder_attempts", 1)
    # The factory sizes the order. This plan only adds the token contract.
    counts = dispatches(policy, sizes=sizes, attempts=attempts)
    plans = {s: (counts[s], station_bound(profile, s, rates, 1), PANEL_OUTPUT.get(s, 16))
             for s in fees if s not in ("visual_judge", "explorer", "preference")
             and (not resume or s not in ("intake", "spec-writer", "test-writer"))}
    # An operator may require a larger floor than the provider's minimum.
    # Verify the entire declared body envelope and every funded dispatch.
    for station, contract in policy.get("request_requirements", {}).items():
        if station not in fees:
            raise ValueError("Unknown request requirement")
        if station not in plans:
            if resume and station in ("intake", "spec-writer", "test-writer"):
                continue
            raise ValueError("Unsupported request requirement")
        count, _, floor = plans[station]
        bound = station_bound(profile, station, rates, positive(contract["bytes"]))
        out = positive(contract["output_tokens"])
        if not policy.get("experimental") and (out < floor or out > 16384 or bound * rates[0] + out * rates[1] > fees[station] * 1_000_000):
            raise ValueError("Unfunded runtime request for " + station)
        plans[station] = (count, bound, out)
    for station in PANEL_OUTPUT.keys() & fees.keys():
        if profile["stations"][station]["planned_output_tokens"] != PANEL_OUTPUT[station]:
            raise ValueError("Reviewer output budget mismatch")
    if policy.get("visual", {}).get("engine") == "astra-broker" and "visual_judge" not in fees:
        raise ValueError("Paid visual review requires a dedicated partition")
    if "visual_judge" in fees:
        from anvil.journey import PHASES
        visual = policy["visual"]
        if (visual.get("free") is not False or not visual.get("components")
                or visual.get("engine") != "astra-broker" or fees["visual_judge"] != VISUAL_CENTS or visual.get("batch_frames") is not True):
            raise ValueError("Require independent funded visual criteria")
        visual_contract(profile)
        if len(PHASES) * len(cfg["servable"]["breakpoints"]) != 10:
            raise ValueError("Require the complete ten-frame Umbral replay")
        calls = counts["visual_judge"]
        if (not policy.get("experimental")
                and not funding(fees, policy["station_cents"], {"visual_judge": calls})["visual_judge"]["funded"]):
            raise ValueError("Visual fee partition exhausted")
        bound = station_bound(profile, "visual_judge", rates, 1)
        if bound * rates[0] + VISUAL_OUTPUT * rates[1] > VISUAL_CENTS * 1_000_000:
            raise ValueError("Visual reservation exceeds visual fee")
        plans["visual_judge"] = (calls, bound, VISUAL_OUTPUT)
    return plans


def check_visual_request(profile, body):
    visual_contract(profile)
    messages = body["input"]
    if (not isinstance(messages, list) or len(messages) != 1 or messages[0]["role"] != "user"
            or body.get("tools") or body.get("max_output_tokens") != VISUAL_OUTPUT):
        raise ValueError("Unexpected judge request")
    items = messages[0]["content"]
    if len(items) != 12 or items[0]["type"] != "input_text":
        raise ValueError("Expected criteria and eleven images")
    for item, mime in zip(items[1:], ["jpeg"] + ["png"] * 10):
        if (item["type"] != "input_image" or item["detail"] != "high"
                or not item["image_url"].startswith(f"data:image/{mime};base64,")):
            raise ValueError("Require inline anchor and render")


def local_tool(tool):
    if tool.get("type") == "namespace":
        return all(local_tool(child) for child in tool["tools"])
    return tool.get("type") in ("function", "custom")


def receipt(raw):
    events = [json.loads(line[5:]) for line in raw.splitlines()
              if line.startswith(b"data:") and line[5:].strip() != b"[DONE]"]
    if not events or events[-1].get("type") not in ("response.completed", "response.incomplete"):
        # The final event carries the usage. Without it the answer was cut short.
        kind = events[-1].get("type") if events else None
        known = kind if kind in ("response.failed", "error") else "no final event"
        raise ProviderLost(f"the provider stream ended without usage ({known})")
    usage = events[-1]["response"]["usage"]
    return usage


class Budget(Ledger):
    def __init__(self, cfg, cents, input_rate, output_rate, path, profile=None, remote=None, **recovery):
        self.remote = remote
        self.visual_limit = 0
        self.requirements = {}
        limits = cfg["efficiency"]
        super().__init__(min(2_000_000, positive(limits["max_run_tokens"])),
                         min(MAX_CENTS, positive(cents)), (input_rate, output_rate),
                         limits["station_budgets"], path, "cloudflare-unified", **recovery)
        self.profile = profile or {}
        self.control = secrets.token_urlsafe()
        self.session = None

    def save(self):
        super().save()
        if self.remote:
            self.remote.checkpoint(self.path)

    def request(self, station, body, send):
        # Lock spans validation, durable reservation, generation and settlement.
        with self.lock:
            if self.stop:
                raise ValueError(self.stop)
            try:
                return self._responses(station, body, send)
            except RequestRefused as exc:
                self.stop_kind = "request_refused"
                self.stop = f"{station}: {exc}"
                self.save()
                raise
            except Exception:
                self.stop_kind = self.stop_kind or "metering_failed"
                self.stop = self.stop or "Unverified provider usage or unsupported request"
                self.save()
                raise

    def _responses(self, station, body, send):
        if station == "visual_judge":
            if sum(row["station"] == station for row in self.rows) >= self.visual_limit:
                raise ValueError("Visual dispatches not funded or exhausted")
            check_visual_request(self.profile, body)
        count_keys = ("model", "instructions", "input", "tools", "tool_choice",
                      "parallel_tool_calls", "text", "reasoning", "truncation")
        transport = {"stream", "service_tier", "store", "include", "prompt_cache_key",
                     "client_metadata", "max_output_tokens", "metadata", "stream_options"}
        if (set(body) - transport - set(count_keys) or body["model"] != MODEL or body.get("stream") is not True
                or body.get("service_tier") not in (None, "default", "auto")
                or not all(local_tool(t) for t in body.get("tools", []))):
            raise RequestRefused("Unsupported Responses fields, model, tier or hosted tool")
        body["service_tier"] = "default"
        body["store"] = False
        requested = min(positive(body.get("max_output_tokens", 16384)), 16384)
        body["max_output_tokens"] = requested
        bound = station_bound(self.profile, station, self.rates,
                               len(request_body(body)))

        def generate(limit):
            body["max_output_tokens"] = limit
            try:
                raw = send(station, body)
            except ProviderError as exc:
                if exc.status in TRANSIENT_HTTP:
                    raise ProviderLost(str(exc)) from None
                # A deterministic answer: the next request would get the same one.
                self.stop_kind = "provider_refused"
                self.stop = f"{station}: {exc}"
                raise
            except (OSError, http.client.HTTPException) as exc:
                raise ProviderLost(f"connection to the provider failed ({type(exc).__name__})") from exc
            return raw, receipt(raw)

        minimum = VISUAL_OUTPUT if station == "visual_judge" else PANEL_OUTPUT.get(station, 16)
        if station in self.requirements:
            contract = self.requirements[station]
            minimum = contract["output_tokens"]
            if requested != minimum or len(request_body(body)) > contract["bytes"]:
                raise RequestRefused("Request does not match funded runtime contract")
        if station in PANEL_OUTPUT and requested != minimum:
            raise ValueError("Reviewer must request its full planned output")
        if station == "visual_judge" and bound * self.rates[0] + minimum * self.rates[1] > VISUAL_CENTS * 1_000_000:
            raise ValueError("Visual reservation exceeds visual fee")
        return self.reserve_call(station, bound, requested, generate, minimum=minimum)

    def dispatch(self, path, token, body, send):
        if path == "/responses":
            with self.lock:
                if not self.session or token != self.session[0]:
                    raise ValueError("Invalid session")
                station = self.session[1]
                return self.request(station, body, send)
        with self.lock:
            if token != self.control:
                raise ValueError("Invalid controller")
            # A lost dispatch stops the ledger until the trusted controller
            # opens the next one. Every other stop is final.
            if path == "/start" and not self.session and self.release():
                station = body["station"]
                if station not in self.parts:
                    raise ValueError("Unfunded station")
                self.session = secrets.token_urlsafe(), station, len(self.rows)
                return json.dumps(dict(key=self.session[0])).encode()
            if path != "/finish" or not self.session or self.session[0] != body["key"]:
                raise ValueError("Invalid session")
            rows = self.rows[self.session[2]:]
            station = self.session[1]
            self.session = None
            if not rows and not self.stop:
                if body.get("client_failed") is True:
                    self.lose(station, "the client ended before any request")
                else:
                    self.stop = "No measured Astra request"
                    self.save()
            usage = None
            if rows and all(r["status"] == "settled" for r in rows):
                usage = {k: sum(r[k] for r in rows) for k in ("input_tokens", "output_tokens")}
            return json.dumps(dict(usage=usage, usage_bound=self.usage_bound(rows), requests=len(rows),
                                   stopped=self.stop, stop_kind=self.stop_kind)).encode()


class ProviderError(ValueError):
    """Only include non-sensitive status information in public reports."""
    def __init__(self, message, status=None):
        super().__init__(message)
        self.status = status


def transport(env):
    key = env.pop("CF_AI_API_TOKEN", "")
    if not key:
        raise SystemExit("Missing Cloudflare Unified Billing credential")
    host, base = UNIFIED_BASE_URL.removeprefix("https://").split("/", 1)
    run_id = env.get("GITHUB_RUN_ID", "local")

    def send(station, body):
        metadata = dict(factory="anvil", run_id=run_id, station=station)
        return post(host, "/" + base + "/responses", body,
                    {"Authorization": "Bearer " + key, "cf-aig-gateway-id": GATEWAY_ID,
                     "cf-aig-metadata": json.dumps(metadata),
                     "cf-aig-skip-cache": "true", "cf-aig-max-attempts": "1"})
    return send


def post(host, route, body, headers):
    conn = http.client.HTTPSConnection(host, timeout=600)
    try:
        conn.request("POST", route, request_body(body),
                     {"User-Agent": "ANVIL-Umbral/1.0", "Content-Type": "application/json", **headers})
        resp = conn.getresponse()
        if resp.status != 200:
            import re
            info = ""
            try:
                payload = json.loads(resp.read(16384))
                error = payload.get("error") or payload["errors"][0]
                code = str(error.get("code", "unknown"))
                if re.fullmatch(r"[a-zA-Z0-9_-]{1,32}", code):
                    info = " code " + code
                message = str(error.get("message", "")).lower()
                for phrase in ("unknown endpoint", "unsupported endpoint", "not supported",
                               "unsupported parameter", "invalid request", "no route", "not found",
                               "invalid model", "unauthorized", "authentication"):
                    if phrase in message:
                        info += " " + phrase
                        break
            except (ValueError, AttributeError, TypeError, IndexError, KeyError):
                pass
            # The factory reads api_error_status to tell a refusal from an outage.
            raise ProviderError(f"provider HTTP {resp.status}{info} api_error_status={resp.status}", resp.status)
        return resp.read()
    finally:
        conn.close()


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_POST(self):
        try:
            size = positive(int(self.headers["Content-Length"]))
            if size > 64 * 1024 * 1024 or self.headers.get("Content-Encoding", "identity") != "identity":
                raise ValueError("Unsupported request encoding")
            data = self.server.budget.dispatch(self.path, self.headers["Authorization"].removeprefix("Bearer "),
                                               json.loads(self.rfile.read(size)), self.server.send)
        except Exception:
            # The stop text is composed from sizes, statuses and station names.
            budget = self.server.budget
            data = json.dumps(dict(error=dict(kind=budget.stop_kind or "refused",
                                              reason=budget.stop or "Invalid session or request"))).encode()
            self.send_response(403)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream" if self.path == "/responses" else "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def check_plan(budget, estimates):
    failed = {s: v for s, v in budget.plan(estimates).items() if not v["feasible"]}
    if failed:
        budget.stop = "Insufficient station funding " + json.dumps(failed)
        budget.save()
        raise ValueError(budget.stop)


def require_review_inputs(project, estimates):
    """Check the same baseline the design gate will read, before opening a ledger."""
    if "reviewer-design" not in estimates:
        return
    from anvil.design import load_design_system
    for name in ("DESIGN.md", "tokens.json"):
        path = project / "design" / name
        if not path.is_file() or path.resolve() != path:
            raise ValueError("Missing or unsafe design baseline")
    design = load_design_system(project)
    if (not design or not design["quality_bars"] or not isinstance(design["tokens"], dict)
            or not design["tokens"]):
        raise ValueError("Incomplete design baseline")


def main():
    resume = "--recover-builder" in sys.argv
    if os.environ.get("GITHUB_RUN_ATTEMPT", "1") != "1" and not resume:
        raise SystemExit("Refusing a rerun with a fresh ledger")
    send = transport(os.environ)
    rates = []
    for name in ("ASTRA_CAP_CENTS", "ASTRA_INPUT_CENTS_PER_MILLION", "ASTRA_OUTPUT_CENTS_PER_MILLION"):
        value = os.environ.get(name, "")
        if not value.isascii() or not value.isdigit() or int(value) < 1:
            raise SystemExit(f"Missing positive integer {name}. No paid execution.")
        rates.append(int(value))
    path = Path(os.environ["RUNNER_TEMP"]) / "astra-budget.json"
    cfg = json.loads(Path("anvil.yaml").read_text())
    raw_profile = os.environ.pop("ASTRA_METER_PROFILE", "") or "{}"
    production = os.environ.get("ANVIL_PRODUCTION") == "1"
    # Preflight failures leave evidence without claiming a new paid order.
    budget = Budget(cfg, *rates, path)
    try:
        if rates[1] < 1600 or rates[2] < 6000:
            raise ValueError("Unsafe rates")
        profile = json.loads(raw_profile)
        validate_profile(profile, budget)
    except (ValueError, KeyError, TypeError, AttributeError):
        budget.stop = "Missing or invalid Astra contract, rates or historical receipts"
        budget.save()
        raise SystemExit(budget.stop) from None
    budget.profile = profile
    if production:
        from anvil.outcomes import OutcomePolicy
        import atexit
        import shutil
        try:
            order_file = Path(sys.argv[sys.argv.index("--work-order") + 1])
            order = json.loads(order_file.read_text())["id"]
            remote = None
            if os.environ.pop("ANVIL_HOSTED_GITHUB", "") == "1":
                from hosted_policy import provision, require_reviewed_meter
                remote = provision(order)
                require_reviewed_meter(remote.client, raw_profile)
            policy = OutcomePolicy.load(Path.cwd(), order)
            if not policy.isolated or not policy.isolated.get("launcher") or policy.cap > min(MAX_CENTS, rates[0]):
                raise ValueError("Require an isolated broker launcher and funded operator policy")
            rates[0] = policy.cap
            budget.money = policy.cap * 1_000_000
            estimates = funded_plan(profile, policy.config, cfg, budget.rates, resume)
            try:
                require_review_inputs(Path.cwd(), estimates)
            except (OSError, ValueError):
                budget.stop = "Design review requires design/DESIGN.md quality bars and design/tokens.json"
                raise
            if not resume and not policy.config.get("experimental"):
                check_plan(budget, estimates)
            if not resume and policy.config["isolated_runtime"]["launcher"] == "launcher":
                from rehearsal import rehearse

                def trial(where):
                    free = Budget(cfg, *rates, where, profile)
                    free.requirements = policy.config.get("request_requirements", {})
                    free.visual_limit = estimates.get("visual_judge", (0,))[0]
                    return free
                print("Rehearsing the whole line without a model", flush=True)
                for station, size, need in rehearse(Path.cwd().resolve(), policy.root, trial, order_file):
                    print(f"  {station}: {size} bytes, about {need} tokens", flush=True)
            identity = hashlib.sha256(order_file.read_bytes() + policy.digest.encode() + raw_profile.encode()).hexdigest()
            ledger = policy.root / (order + ".astra-ledger")
            if remote and resume:
                remote.restore(ledger)
            budget = Budget(cfg, *rates, ledger, profile, remote=remote, identity=identity, resume=resume)
            budget.requirements = policy.config.get("request_requirements", {})
            if "visual_judge" in estimates:
                budget.visual_limit = estimates["visual_judge"][0]
        except (OSError, ValueError, KeyError, TypeError, AttributeError, IndexError) as exc:
            # Our own ValueErrors carry fixed texts, digests and station names.
            cause = str(exc)[:900] if type(exc) is ValueError else type(exc).__name__
            budget.stop = budget.stop or f"No paid execution, preflight failed: {cause}"
            budget.save()
            raise SystemExit(budget.stop) from None
        atexit.register(shutil.copyfile, ledger, path)
        path = ledger
        if resume and not policy.config.get("experimental"):
            check_plan(budget, estimates)
    elif resume:
        raise SystemExit("Recovery requires durable operator storage")
    with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as srv:
        srv.budget = budget
        srv.send = send
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        env = dict(os.environ, ANVIL_BROKER=f"http://127.0.0.1:{srv.server_port}",
                   ANVIL_CONTROLLER=budget.control)
        try:
            code = subprocess.call([sys.executable, "-m", "anvil.cli", *sys.argv[1:]], env=env)
        finally:
            srv.shutdown()
            if budget.remote:
                with budget.lock:
                    budget.save()
            print(path.read_text())
        return 1 if budget.stop or budget.session or not budget.rows else code


if __name__ == "__main__":
    sys.exit(main())
