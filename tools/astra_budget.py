"""Run one ANVIL line behind a fail-closed Responses API budget broker."""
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
from anvil.metering import Ledger, positive, verified_bound

ROUTE = UNIFIED_BASE_URL + "/responses#" + GATEWAY_ID


def local_tool(tool):
    if tool.get("type") == "namespace":
        return all(local_tool(child) for child in tool["tools"])
    return tool.get("type") in ("function", "custom")


def receipt(raw):
    events = [json.loads(line[5:]) for line in raw.splitlines()
              if line.startswith(b"data:") and line[5:].strip() != b"[DONE]"]
    if not events or events[-1].get("type") not in ("response.completed", "response.incomplete"):
        raise ValueError("Missing final usage")
    usage = events[-1]["response"]["usage"]
    return usage


class Budget(Ledger):
    def __init__(self, cfg, cents, input_rate, output_rate, path, profile=None):
        limits = cfg["efficiency"]
        super().__init__(min(2_000_000, positive(limits["max_run_tokens"])),
                         min(500, positive(cents)), (input_rate, output_rate),
                         limits["station_budgets"], path, "cloudflare-unified")
        self.profile = profile or {}
        self.control = secrets.token_urlsafe()
        self.session = None

    def request(self, station, body, send):
        # Lock spans validation, durable reservation, generation and settlement.
        with self.lock:
            if self.stop:
                raise ValueError(self.stop)
            try:
                return self._responses(station, body, send)
            except Exception:
                self.stop = self.stop or "Unverified provider usage or unsupported request"
                self.save()
                raise

    def _responses(self, station, body, send):
        count_keys = ("model", "instructions", "input", "tools", "tool_choice",
                      "parallel_tool_calls", "text", "reasoning", "truncation")
        transport = {"stream", "service_tier", "store", "include", "prompt_cache_key",
                     "client_metadata", "max_output_tokens", "metadata", "stream_options"}
        if (set(body) - transport - set(count_keys) or body["model"] != MODEL or body.get("stream") is not True
                or body.get("service_tier") not in (None, "default", "auto")
                or not all(local_tool(t) for t in body.get("tools", []))):
            raise ValueError("Unsupported model or hosted tool")
        body["service_tier"] = "default"
        body["store"] = False
        requested = min(positive(body.get("max_output_tokens", 16384)), 16384)
        body["max_output_tokens"] = requested
        bound = verified_bound(self.profile, ROUTE, MODEL, self.rates,
                               len(json.dumps(body).encode()))

        def generate(limit):
            body["max_output_tokens"] = limit
            raw = send(station, body)
            return raw, receipt(raw)

        return self.reserve_call(station, bound, requested, generate, minimum=16)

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
            if path == "/start" and not self.session and not self.stop:
                station = body["station"]
                if station not in self.parts:
                    raise ValueError("Unfunded station")
                self.session = secrets.token_urlsafe(), station, len(self.rows)
                return json.dumps(dict(key=self.session[0])).encode()
            if path != "/finish" or not self.session or self.session[0] != body["key"]:
                raise ValueError("Invalid session")
            rows = self.rows[self.session[2]:]
            self.session = None
            if not rows:
                self.stop = self.stop or "No measured Astra request"
                self.save()
            usage = None
            if rows and all(r["status"] == "settled" for r in rows):
                usage = {k: sum(r[k] for r in rows) for k in ("input_tokens", "output_tokens")}
            return json.dumps(dict(usage=usage, stopped=self.stop)).encode()


class ProviderError(ValueError):
    """Only include non-sensitive status information in public reports."""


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
        conn.request("POST", route, json.dumps(body).encode(),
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
            raise ProviderError(f"{route} HTTP {resp.status}{info}")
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
            self.send_error(403, "Astra budget or metering refused")
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream" if self.path == "/responses" else "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def main():
    if os.environ.get("GITHUB_RUN_ATTEMPT", "1") != "1":
        raise SystemExit("Refusing a rerun with a fresh ledger")
    send = transport(os.environ)
    rates = []
    for name in ("ASTRA_CAP_CENTS", "ASTRA_INPUT_CENTS_PER_MILLION", "ASTRA_OUTPUT_CENTS_PER_MILLION"):
        value = os.environ.get(name, "")
        if not value.isascii() or not value.isdigit() or int(value) < 1:
            raise SystemExit(f"Missing positive integer {name}. No paid execution.")
        rates.append(int(value))
    path = Path(os.environ["RUNNER_TEMP"]) / "astra-budget.json"
    budget = Budget(json.loads(Path("anvil.yaml").read_text()), *rates, path)
    try:
        if rates[1] < 1600 or rates[2] < 6000:
            raise ValueError("Unsafe rates")
        budget.profile = json.loads(os.environ.pop("ASTRA_METER_PROFILE", "") or "{}")
        verified_bound(budget.profile, ROUTE, MODEL, budget.rates, 1)
    except (ValueError, KeyError, TypeError, AttributeError):
        budget.stop = "Missing or invalid Astra contract, rates or historical receipts"
        budget.save()
        raise SystemExit(budget.stop) from None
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
            print(path.read_text())
        return 1 if budget.stop or budget.session or not budget.rows else code


if __name__ == "__main__":
    sys.exit(main())
