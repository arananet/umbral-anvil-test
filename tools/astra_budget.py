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
UNIT = 1_000_000  # millionths of one cent


def positive(n):
    if type(n) is not int or n <= 0:
        raise ValueError("Expected positive integer budget or rate")
    return n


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
    a, b = usage["input_tokens"], usage["output_tokens"]
    if type(a) is not int or a < 1 or type(b) is not int or b < 0 or usage["total_tokens"] != a + b:
        raise ValueError("Invalid token usage")
    return a, b


class Budget:
    def __init__(self, cfg, cents, input_rate, output_rate, path, meter="cloudflare"):
        self.meter = meter
        limits = cfg["efficiency"]
        self.tokens = min(2_000_000, positive(limits["max_run_tokens"]))
        self.money = min(500, positive(cents)) * UNIT
        self.rates = positive(input_rate), positive(output_rate)
        self.parts = {s: positive(v) for s, v in limits["station_budgets"].items()}
        if sum(self.parts.values()) > self.tokens or not self.parts:
            raise ValueError("Invalid station partitions")
        self.path = path
        self.rows = []
        self.stop = None
        self.lock = threading.RLock()
        self.control = secrets.token_urlsafe()
        self.session = None
        self.save()

    def save(self):
        exposure = sum(r["units"] for r in self.rows)
        data = dict(meter=self.meter, cap_cents=self.money // UNIT, cap_tokens=self.tokens,
                    cents_per_million=self.rates, stopped=self.stop,
                    exposure_usd=f"{exposure // (100 * UNIT)}.{exposure % (100 * UNIT):08d}",
                    tokens_reserved_or_used=sum(r["tokens"] for r in self.rows), calls=self.rows)
        tmp = self.path.with_suffix(".tmp")
        tmp.write_text(json.dumps(data, indent=2))
        tmp.replace(self.path)

    def request(self, station, body, send):
        # Lock spans count, durable reservation, generation and settlement.
        with self.lock:
            if self.stop:
                raise ValueError(self.stop)
            try:
                return self._call(station, body, send)
            except Exception:
                self.stop = self.stop or "Unverified provider usage or unsupported request"
                self.save()
                raise

    def _call(self, station, body, send):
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
        part = self.parts[station]
        own = [r for r in self.rows if r["station"] == station]
        tokens = min(part - sum(r["tokens"] for r in own),
                     self.tokens - sum(r["tokens"] for r in self.rows))
        units = min(self.money * part // self.tokens - sum(r["units"] for r in own),
                    self.money - sum(r["units"] for r in self.rows))
        rin, rout = self.rates
        # Only a provider-authoritative, unbilled count is acceptable.
        count = {k: body[k] for k in count_keys if k in body}
        try:
            n = positive(json.loads(send("/responses/input_tokens", count))["input_tokens"])
        except Exception as exc:
            detail = str(exc) if isinstance(exc, ProviderError) else type(exc).__name__
            if isinstance(exc, ProviderError) and "HTTP 400" in detail:
                # A tiny count-only diagnostic distinguishes an unavailable
                # endpoint from an incompatible request. Never use its count.
                try:
                    probe = send("/responses/input_tokens", {"model": MODEL, "input": "test"})
                    positive(json.loads(probe)["input_tokens"])
                    detail += ", minimal count succeeded"
                except ProviderError as probe_error:
                    detail += ", minimal count also failed: " + str(probe_error)
                except Exception:
                    detail += ", minimal count invalid"
            self.stop = f"Authoritative input count unavailable ({detail}). No generation dispatched."
            raise
        out = min(positive(body.get("max_output_tokens", 16384)), tokens - n, (units - n * rin) // rout)
        if out < 16:
            self.stop = "Insufficient token or dollar partition for " + station
            raise ValueError(self.stop)
        body["max_output_tokens"] = out
        row = dict(station=station, tokens=n+out, units=n*rin+out*rout, status="reserved",
                   input_bound=n, output_bound=out)
        self.rows.append(row)
        self.save()
        raw = send("/responses", body)
        a, b = receipt(raw)
        if a > n or b > out:
            row.update(status="provider_bound_violation", tokens=max(a+b, n+out),
                       units=max(row["units"], a*rin+b*rout), input_tokens=a, output_tokens=b)
            raise ValueError("Provider exceeded reservation")
        row.update(status="settled", tokens=a+b, units=a*rin+b*rout, input_tokens=a, output_tokens=b)
        self.save()
        return raw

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


def upstream(secret, route, body):
    if route not in ("/responses/input_tokens", "/responses") or body["model"] != MODEL:
        raise ValueError("Unapproved Astra route")
    account = UNIFIED_BASE_URL.split("/accounts/")[1].split("/")[0]
    base = f"/v1/{account}/{GATEWAY_ID}/openai"
    # The native endpoint expects a bare model name.
    native = dict(body, model=MODEL.removeprefix("openai/"))
    return post("gateway.ai.cloudflare.com", base + route, native,
                {"cf-aig-authorization": "Bearer " + secret,
                 "cf-aig-skip-cache": "true", "cf-aig-max-attempts": "1"})


def split_route(count_key, generation_key, route, body):
    """Explicit opt-in. Never send a generation request to the counting service."""
    if not count_key or not generation_key or body["model"] != MODEL:
        raise ValueError("Incomplete split route")
    if route == "/responses/input_tokens":
        native = dict(body, model=MODEL.removeprefix("openai/"))
        raw = post("api.openai.com", "/v1/responses/input_tokens", native,
                   {"Authorization": "Bearer " + count_key})
        if json.loads(raw).get("object") != "response.input_tokens":
            raise ValueError("Invalid count response")
        return raw
    if route != "/responses":
        raise ValueError("Unsupported generation path")
    host, base = UNIFIED_BASE_URL.removeprefix("https://").split("/", 1)
    return post(host, "/" + base + route, body,
                {"Authorization": "Bearer " + generation_key, "cf-aig-gateway-id": GATEWAY_ID,
                 "cf-aig-skip-cache": "true", "cf-aig-max-attempts": "1"})


def transport(env):
    mode = env.pop("ASTRA_COUNT_ROUTE", "") or "cloudflare"
    gateway = env.pop("CF_AIG_TOKEN", "")
    unified = env.pop("CF_AI_API_TOKEN", "")
    count = env.pop("ASTRA_COUNT_API_KEY", "")
    if mode == "cloudflare" and (gateway or unified):
        return mode, lambda route, body: upstream(gateway or unified, route, body)
    if mode == "openai" and count and unified:
        return mode, lambda route, body: split_route(count, unified, route, body)
    raise SystemExit("Missing credential or unknown ASTRA_COUNT_ROUTE. No generation.")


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
    mode, send = transport(os.environ)
    rates = []
    for name in ("ASTRA_CAP_CENTS", "ASTRA_INPUT_CENTS_PER_MILLION", "ASTRA_OUTPUT_CENTS_PER_MILLION"):
        value = os.environ.get(name, "")
        if not value.isascii() or not value.isdigit() or int(value) < 1:
            raise SystemExit(f"Missing positive integer {name}. No paid execution.")
        rates.append(int(value))
    path = Path(os.environ["RUNNER_TEMP"]) / "astra-budget.json"
    path.touch(exist_ok=False)
    budget = Budget(json.loads(Path("anvil.yaml").read_text()), *rates, path, meter=mode)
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
