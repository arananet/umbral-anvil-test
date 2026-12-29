"""Offline budget regressions. No provider credentials or paid calls."""
import json
import os
from pathlib import Path
import sys
import tempfile
import threading
import unittest
from unittest.mock import patch
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import astra_budget as meter
import astra_station as station


def event(a=10, b=15):
    return b"data: " + json.dumps(dict(type="response.completed", response=dict(
        usage=dict(input_tokens=a, output_tokens=b, total_tokens=a+b)))).encode() + b"\n\n"


def request():
    return dict(model=meter.MODEL, stream=True, input="fixture")


class Meter(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.path = Path(tmp.name) / "meter.json"
        self.cfg = dict(efficiency=dict(max_run_tokens=100, station_budgets=dict(builder=50, review=50)))
        self.meter = meter.Budget(self.cfg, 1, 100, 100, self.path)
        self.calls = []

    def send(self, route, data):
        if route.endswith("input_tokens"):
            return b'{"input_tokens":10}'
        self.calls.append(data["max_output_tokens"])
        self.assertEqual(json.loads(self.path.read_text())["calls"][-1]["status"], "reserved")
        return event()

    def test_umbral_run_ceiling_and_station_split(self):
        cfg = json.loads((Path(__file__).resolve().parents[1] / "anvil.yaml").read_text())
        limits = cfg["efficiency"]
        self.assertEqual(limits["max_run_tokens"], 2_000_000)
        self.assertEqual(sum(limits["station_budgets"].values()), 2_000_000)
        self.assertEqual(limits["station_budgets"]["builder"], 1_000_000)
        limits["max_run_tokens"] = 4_000_000
        self.assertEqual(meter.Budget(cfg, 100, 1, 1, self.path).tokens, 2_000_000)

    def test_station_retries_and_run_partition(self):
        for sid in ("builder", "review"):
            self.meter.request(sid, request(), self.send)
        with self.assertRaises(ValueError):
            self.meter.request("builder", request(), self.send)
        self.assertEqual([40, 40], self.calls)
        self.assertEqual(json.loads(self.path.read_text())["tokens_reserved_or_used"], 50)

    def test_dollars_clamp_output_and_block_unaffordable_input(self):
        meter.Budget(self.cfg, 1, 10000, 20000, self.path).request("builder", request(), self.send)
        self.assertEqual([20], self.calls)
        with self.assertRaises(ValueError):
            meter.Budget(self.cfg, 1, 50000, 20000, self.path).request("builder", request(), self.send)
        self.assertEqual([20], self.calls)

    def test_missing_receipt_or_timeout_keeps_maximum(self):
        for failure in [b"", b"data: {}\n", event(11, 15), event(10, 41), TimeoutError()]:
            ledger = meter.Budget(self.cfg, 1, 100, 100, self.path)
            def send(route, body):
                if route.endswith("input_tokens"):
                    return b'{"input_tokens":10}'
                if isinstance(failure, Exception):
                    raise failure
                return failure
            with self.assertRaises((ValueError, TimeoutError)):
                ledger.request("builder", request(), send)
            self.assertGreaterEqual(ledger.rows[0]["tokens"], 50)
            with self.assertRaises(ValueError):
                ledger.request("review", request(), self.send)
        self.assertFalse(self.calls)

    def test_no_generation_without_authoritative_count_or_rates(self):
        for n in [None, 0, -1, 1.5, True]:
            with self.assertRaises(ValueError):
                meter.Budget(self.cfg, 1, n, 1, self.path)
        with self.assertRaises(KeyError):
            self.meter.request("builder", request(), lambda route, body: b"{}")
        self.assertEqual(self.meter.rows, [])
        self.assertIsNotNone(self.meter.stop)

    def test_minimal_count_cannot_authorize_a_failed_full_count(self):
        calls = []
        def send(route, body):
            calls.append(route)
            if len(calls) == 1:
                raise meter.ProviderError("HTTP 400")
            return b'{"input_tokens": 1}'
        with self.assertRaises(meter.ProviderError):
            self.meter.request("builder", request(), send)
        self.assertEqual(calls, ["/responses/input_tokens"] * 2)
        self.assertFalse(self.meter.rows)
        self.assertIn("minimal count succeeded", self.meter.stop)

    def test_native_count_and_generation_use_same_route_and_model(self):
        with patch.object(meter.http.client, "HTTPSConnection") as connect:
            connection = connect.return_value
            connection.getresponse.return_value.status = 200
            for path in ("/responses/input_tokens", "/responses"):
                body = request()
                meter.upstream("test-key", path, body)
                self.assertEqual(connect.call_args.args[0], "gateway.ai.cloudflare.com")
                method, url, data, headers = connection.request.call_args.args
                self.assertEqual(method, "POST")
                self.assertTrue(url.endswith("/" + meter.GATEWAY_ID + "/openai" + path))
                self.assertEqual(json.loads(data)["model"], "gpt-6.3-astra")
                self.assertEqual(body["model"], meter.MODEL)
                self.assertNotIn("Authorization", headers)
                self.assertEqual(headers["cf-aig-authorization"], "Bearer test-key")
        self.assertEqual(meter.Budget(self.cfg, 9999, 1, 1, self.path).money, 500 * meter.UNIT)

    def test_explicit_counter_isolated_and_settled(self):
        env = dict(ASTRA_COUNT_ROUTE="openai", ASTRA_COUNT_API_KEY="counter", CF_AI_API_TOKEN="provider")
        mode, send = meter.transport(env)
        self.assertEqual(mode, "openai")
        self.assertFalse(env)
        with patch.object(meter, "post", side_effect=[
                b'{"object":"response.input_tokens","input_tokens":10}', event()]) as post:
            self.meter.request("builder", request(), send)
            count, generate = [call.args for call in post.call_args_list]
            self.assertEqual(count[:2], ("api.openai.com", "/v1/responses/input_tokens"))
            self.assertEqual(count[3]["Authorization"], "Bearer counter")
            self.assertEqual(generate[0], "api.cloudflare.com")
            self.assertEqual(generate[3]["Authorization"], "Bearer provider")
            self.assertEqual(generate[2]["max_output_tokens"], 40)
            self.assertEqual(self.meter.rows[0]["tokens"], 25)

    def test_no_direct_count_without_opt_in_or_key(self):
        env = dict(ASTRA_COUNT_API_KEY="counter", CF_AI_API_TOKEN="provider")
        mode, _ = meter.transport(env)
        self.assertEqual(mode, "cloudflare")
        self.assertFalse(env)
        with self.assertRaises(SystemExit):
            meter.transport(dict(ASTRA_COUNT_ROUTE="openai", CF_AI_API_TOKEN="provider"))
        with patch.object(meter, "post", return_value=b'{"input_tokens":10}') as post:
            with self.assertRaises(ValueError):
                self.meter.request("builder", request(),
                                   lambda r, b: meter.split_route("counter", "provider", r, b))
            self.assertEqual(post.call_count, 1)
            self.assertFalse(self.meter.rows)

    def test_parallel_calls_share_one_partition(self):
        def call(_):
            try:
                self.meter.request("builder", request(), self.send)
                return True
            except ValueError:
                return False
        with ThreadPoolExecutor(4) as workers:
            self.assertEqual(sum(workers.map(call, range(4))), 1)
        self.assertEqual(self.calls, [40])

    def test_guard_invalid_sessions_and_hosted_tools(self):
        with self.assertRaises(ValueError):
            self.meter.dispatch("/responses", "bad", request(), self.send)
        with self.assertRaises(ValueError):
            self.meter.request("builder", dict(request(), tools=[{"type":"web_search"}]), self.send)
        self.assertFalse(self.calls)

    def test_offline_wrapper_and_usage_sidecar(self):
        with meter.ThreadingHTTPServer(("127.0.0.1", 0), meter.Handler) as srv:
            srv.budget, srv.send = self.meter, self.send
            threading.Thread(target=srv.serve_forever, daemon=True).start()
            directory = self.path.parent
            packet = directory / "packet"
            packet.write_text("# Task packet: builder\nBuild fixture")
            output = directory / "builder.output.md"
            usage = directory / "usage.json"
            env = dict(ANVIL_BROKER=f"http://127.0.0.1:{srv.server_port}",
                       ANVIL_CONTROLLER=self.meter.control, ANVIL_USAGE_PATH=str(usage))
            def codex(cmd, **kwargs):
                if cmd[0] == "git":
                    return meter.subprocess.CompletedProcess(cmd, 0, stdout="")
                child = kwargs["env"]
                self.assertNotIn("CF_AI_API_TOKEN", child)
                self.assertNotIn("ANVIL_CONTROLLER", child)
                conn = meter.http.client.HTTPConnection("127.0.0.1", srv.server_port)
                conn.request("POST", "/responses", json.dumps(request()),
                             {"Authorization": "Bearer " + child["ANVIL_SESSION"]})
                self.assertEqual(conn.getresponse().read(), event())
                conn.close()
                (Path(child["CODEX_HOME"]) / "last-message.txt").write_text("done")
                return meter.subprocess.CompletedProcess(cmd, 0, stdout="ok")
            try:
                with patch.dict(os.environ, env, clear=True), patch.object(sys, "argv", [
                        "astra_station", str(packet), str(output), "gpt-6.3-astra", "builder"
                ]), patch.object(station.subprocess, "run", codex):
                    self.assertEqual(station.main(), 0)
                self.assertEqual(json.loads(usage.read_text())["usage"], dict(input_tokens=10, output_tokens=15))
                self.assertIsNone(self.meter.session)
            finally:
                srv.shutdown()


if __name__ == "__main__":
    unittest.main()
