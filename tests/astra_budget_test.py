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
    def test_design_readiness_before_spending(self):
        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp).resolve()
            design = project / "design"
            design.mkdir()
            meter.require_review_inputs(project, {"reviewer-tests": ()})
            plan = {"reviewer-design": ()}
            with self.assertRaises(ValueError):
                meter.require_review_inputs(project, plan)
            (design / "DESIGN.md").write_text("## Quality Bars\nReadable silhouette")
            for invalid in ("{", "{}", "[]"):
                (design / "tokens.json").write_text(invalid)
                with self.assertRaises(ValueError):
                    meter.require_review_inputs(project, plan)
            (design / "tokens.json").write_text('{"ink":"#111111"}')
            meter.require_review_inputs(project, plan)
            (design / "DESIGN.md").write_text("# Empty")
            with self.assertRaises(ValueError):
                meter.require_review_inputs(project, plan)
            meter.require_review_inputs(Path(__file__).resolve().parents[1], plan)

    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.path = Path(tmp.name) / "meter.json"
        self.cfg = dict(efficiency=dict(max_run_tokens=100, station_budgets=dict(builder=50, review=50)))
        self.profile = dict(model=meter.MODEL, route=meter.ROUTE, verified=True,
                            contract_url="https://example.invalid/test", max_request_bytes=500,
                            max_input_tokens=10, receipts=[dict(model=meter.MODEL, route=meter.ROUTE,
                            id="fixture", request_bytes=150, input_tokens=10, output_tokens=15,
                            total_tokens=25, cost_microcents=100)])
        self.meter = self.budget(100, 100)
        self.calls = []

    def budget(self, rin, rout):
        self.path = self.path.with_name(self.path.name + "x")
        return meter.Budget(self.cfg, 1, rin, rout, self.path, self.profile)

    def send(self, route, data):
        self.calls.append(data["max_output_tokens"])
        self.assertEqual(json.loads(self.path.read_text())["calls"][-1]["status"], "reserved")
        return event()

    def test_umbral_run_ceiling_and_station_split(self):
        cfg = json.loads((Path(__file__).resolve().parents[1] / "anvil.yaml").read_text())
        limits = cfg["efficiency"]
        self.assertEqual(limits["max_run_tokens"], 2_000_000)
        self.assertEqual(sum(limits["station_budgets"].values()), 2_000_000)
        self.assertEqual(limits["station_budgets"]["builder"], 625_000)
        limits["max_run_tokens"] = 4_000_000
        self.assertEqual(meter.Budget(cfg, 100, 1, 1, self.path.with_name("other")).tokens, 2_000_000)

    def test_station_retries_and_run_partition(self):
        for sid in ("builder", "review"):
            self.meter.request(sid, request(), self.send)
        with self.assertRaises(ValueError):
            self.meter.request("builder", request(), self.send)
        self.assertEqual([40, 40], self.calls)
        self.assertEqual(json.loads(self.path.read_text())["tokens_reserved_or_used"], 50)

    def test_dollars_clamp_output_and_block_unaffordable_input(self):
        self.budget(10000, 20000).request("builder", request(), self.send)
        self.assertEqual([20], self.calls)
        with self.assertRaises(ValueError):
            self.budget(50000, 20000).request("builder", request(), self.send)
        self.assertEqual([20], self.calls)

    def test_missing_receipt_or_timeout_keeps_maximum(self):
        for failure in [b"", b"data: {}\n", event(11, 15), event(10, 41), TimeoutError()]:
            ledger = self.budget(100, 100)
            def send(route, body):
                if isinstance(failure, Exception):
                    raise failure
                return failure
            with self.assertRaises((ValueError, TimeoutError)):
                ledger.request("builder", request(), send)
            self.assertGreaterEqual(ledger.rows[0]["tokens"], 50)
            with self.assertRaises(ValueError):
                ledger.request("review", request(), self.send)
        self.assertFalse(self.calls)

    def test_infeasible_builder_blocks_before_any_call(self):
        with self.assertRaisesRegex(ValueError, "builder"):
            meter.check_plan(self.meter, {"builder": (2, 10, 16)})
        self.assertFalse(self.calls)
        self.assertFalse(self.meter.rows)

    def test_restored_budget_includes_prior_spend(self):
        path = self.path.with_name("protected")
        args = (self.cfg, 1, 100, 100, path, self.profile)
        ledger = meter.Budget(*args, identity="original")
        ledger.request("builder", request(), lambda *args: event())
        ledger.guard.close()
        restored = meter.Budget(*args, identity="original", resume=True)
        self.addCleanup(restored.guard.close)
        with self.assertRaisesRegex(ValueError, "builder"):
            meter.check_plan(restored, {"builder": (1, 10, 16)})
        self.assertEqual(restored.rows[0]["tokens"], 25)

    def test_production_missing_contract_no_dispatch(self):
        env = dict(ANVIL_PRODUCTION="1", ASTRA_CAP_CENTS="500", RUNNER_TEMP=str(self.path.parent),
                   CF_AI_API_TOKEN="fixture", ASTRA_INPUT_CENTS_PER_MILLION="1600",
                   ASTRA_OUTPUT_CENTS_PER_MILLION="6000")
        config_path = Path(__file__).resolve().parents[1] / "anvil.yaml"
        from contextlib import chdir
        with chdir(config_path.parent), patch.dict(os.environ, env, clear=True), patch.object(meter, "post") as post:
            with self.assertRaisesRegex(SystemExit, "contract"):
                meter.main()
            post.assert_not_called()
        result = json.loads((self.path.parent / "astra-budget.json").read_text())
        self.assertEqual(result["calls"], [])
        self.assertEqual(result["exposure_usd"], "0.00000000")

    def test_offline_funding(self):
        from check_meter import check
        cfg = json.loads((Path(__file__).resolve().parents[1] / "anvil.yaml").read_text())
        policy = dict(cap_cents=500, builder_attempts=2, fixed_fee_cents={"intake":12,"builder":125})
        large = dict(self.profile, max_input_tokens=44683)
        with self.assertRaises(ValueError):
            check(large, policy, cfg)
        check(dict(verified=True, stations={"builder":large, "intake":self.profile}), policy, cfg)
        with self.assertRaises(KeyError):
            check(dict(verified=True, stations={"builder":large}), policy, cfg)

    def test_fund_whole_runtime_contract_before_first_station(self):
        required = dict(bytes=48000, output_tokens=13000)
        profile = dict(self.profile, max_input_tokens=52096, max_request_bytes=48000)
        policy = dict(builder_attempts=2, fixed_fee_cents={"builder":169},
                      request_requirements={"builder":required})
        def plan():
            return meter.funded_plan(profile, policy, self.cfg, (1600, 6000))
        self.assertEqual(plan()["builder"], (2, 52096, 13000))
        for key, value in (("bytes", 48001), ("output_tokens", 15000)):
            with patch.dict(required, {key:value}), self.assertRaises(ValueError):
                plan()
        self.meter.requirements = {"builder":dict(bytes=500, output_tokens=25)}
        with self.assertRaises(meter.RequestRefused):
            self.meter.request("builder", request(), self.send)
        self.assertFalse(self.calls)

    def test_station_contracts(self):
        self.meter.profile = dict(verified=True, stations={
            "builder": dict(self.profile, max_input_tokens=20), "review": self.profile})
        for name in ("builder", "review"):
            self.meter.request(name, request(), self.send)
        self.assertEqual(self.calls, [30, 40])

    def test_station_contract_refusals(self):
        for change in (dict(verified=False), dict(max_request_bytes=151),
                       dict(receipts=[dict(self.profile["receipts"][0], request_bytes=None, route="/run")])):
            budget = self.budget(100, 100)
            budget.profile = dict(verified=True, stations={"builder": dict(self.profile, **change)})
            with self.assertRaises((ValueError, KeyError)):
                budget.request("builder", dict(request(), input="x"*200), self.send)
        for profile in (dict(verified=False, stations={"builder":self.profile}),
                        dict(verified=True, stations={"review":self.profile})):
            with self.assertRaises((ValueError, KeyError)):
                meter.station_bound(profile, "builder", (100,100), 1)
        self.assertFalse(self.calls)

    def test_order_cap_and_panel(self):
        cfg = json.loads((Path(__file__).resolve().parents[1]/"anvil.yaml").read_text())
        parts = cfg["efficiency"]["station_budgets"]
        self.assertEqual(sum(parts.values()), 2_000_000)
        for cap in (500, 1000, 2001, meter.MAX_CENTS):
            b = meter.Budget(cfg, cap, 1600, 6000, self.path.with_name(str(cap)), self.profile)
            self.assertEqual(b.money, min(cap, meter.MAX_CENTS)*1_000_000)
        for role, limit in meter.PANEL_OUTPUT.items():
            image = role in ("reviewer-design","reviewer-ux","reviewer-tests")
            # Longest answers measured: 2902 tokens in images, 353 in text.
            self.assertEqual(limit, 4608 if image else 1024)
            bound = 42000 if image else 24000 if role == "reviewer-spec" else 12288
            entry = dict(self.profile, planned_output_tokens=limit, max_input_tokens=bound)
            profile = dict(verified=True, stations={role:entry})
            policy = dict(fixed_fee_cents={role:meter.MAX_CENTS*parts[role]//2_000_000})
            plan = meter.funded_plan(profile,policy,cfg,(1600,6000))
            self.assertEqual(plan[role],(1,bound,limit))
            self.assertTrue(b.plan(plan)[role]["feasible"])
            b.profile = profile
            with self.assertRaises(ValueError):
                b.request(role,dict(request(),max_output_tokens=limit-1),self.send)
        self.assertFalse(self.calls)

    def visual_fixture(self):
        return dict(self.profile,scope="umbral-replay-high-v1",max_input_tokens=9600,
                    planned_output_tokens=1536,max_request_bytes=32*1024**2,
                    receipts=[dict(self.profile["receipts"][0],id=f"fixture{i}",
                        high_detail_images=11,input_tokens=8762,output_tokens=768,
                        total_tokens=9530,request_bytes=8470000,cost_microcents=11830000)
                        for i in range(3)])

    def test_visual_contract_and_full_plan(self):
        from check_meter import check
        cfg = json.loads((Path(__file__).resolve().parents[1]/"anvil.yaml").read_text())
        policy = dict(visual=dict(engine="astra-broker", batch_frames=True, free=False, components={"hero":"pose"}),
                      fixed_fee_cents={"visual_judge":25}, station_cents={"visual_judge":100},
                      cap_cents=2000, builder_attempts=2)
        entry = self.visual_fixture()
        profile = dict(verified=True, stations=dict(visual_judge=entry))
        check(profile,policy,cfg)
        self.assertEqual(meter.funded_plan(profile,policy,cfg,(1600,6000))["visual_judge"],(4,9600,1536))
        with self.assertRaises(ValueError):
            meter.funded_plan(profile,policy,cfg,(1700,6000))
        for bad in (dict(planned_output_tokens=768),dict(receipts=entry["receipts"][:2]),
                    dict(max_input_tokens=9601), dict(scope="text"), dict(verified=False),
                    dict(receipts=self.profile["receipts"])):
            with self.assertRaises(ValueError):
                check(dict(profile,stations={"visual_judge":dict(entry,**bad)}),policy,cfg)
        for bad in (dict(fixed_fee_cents={}),dict(station_cents={"visual_judge":99}),
                    dict(visual=dict(policy["visual"],free=True))):
            with self.assertRaises(ValueError):
                check(profile,dict(policy,**bad),cfg)

    def test_visual_dispatch_requires_plan_and_both_images(self):
        cfg = json.loads((Path(__file__).resolve().parents[1]/"anvil.yaml").read_text())
        entry = self.visual_fixture()
        profile = dict(verified=True,stations=dict(visual_judge=entry))
        body = dict(request(),max_output_tokens=1536,input=[dict(role="user",content=[
            dict(type="input_text",text="criteria"),
            dict(type="input_image",detail="high",image_url="data:image/jpeg;base64,QQ=="),
            *[dict(type="input_image",detail="high",image_url="data:image/png;base64,Qg==")]*10])])
        for n in (0,1):
            b=meter.Budget(cfg,1000,1600,6000,self.path.with_name(str(n)),profile)
            b.visual_limit=n
            if n:
                b.request("visual_judge",body,lambda *_:event(10,5))
                self.assertEqual(b.rows[0]["station"],"visual_judge")
            with self.assertRaises(ValueError):
                b.request("visual_judge",body,self.send)
        body["input"][0]["content"].pop()
        with self.assertRaises(ValueError):
            meter.check_visual_request(profile,body)
        self.assertFalse(self.calls)

    def test_missing_profile(self):
        self.meter.profile = {}
        with self.assertRaises(ValueError):
            self.meter.request("builder", request(), self.send)
        self.assertFalse(self.calls)

    def test_unified_only(self):
        env = dict(CF_AI_API_TOKEN="test")
        send = meter.transport(env)
        self.assertFalse(env)
        with patch.object(meter, "post", return_value=event()) as post:
            self.meter.request("builder", request(), send)
            post.assert_called_once()
            host, route, body, headers = post.call_args.args
            self.assertEqual("https://" + host + route, meter.UNIFIED_BASE_URL + "/responses")
            self.assertEqual(headers["cf-aig-gateway-id"], meter.GATEWAY_ID)
            self.assertEqual(json.loads(headers["cf-aig-metadata"]),
                             dict(factory="anvil", station="builder", run_id="local"))
            self.assertEqual(body["model"], meter.MODEL)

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

    def test_oversized_request_is_not_a_spending_stop(self):
        start = self.meter.dispatch("/start", self.meter.control, {"station": "builder"}, self.send)
        session = json.loads(start)
        raw = dict(request(), input="sensitive text" * 100)
        with self.assertRaises(meter.RequestRefused):
            self.meter.dispatch("/responses", session["key"], raw, self.send)
        result = json.loads(self.meter.dispatch("/finish", self.meter.control, session, self.send))
        stored = json.loads(self.path.read_text())
        self.assertEqual(result["stop_kind"], "request_refused")
        self.assertEqual(result["stop_kind"], stored["stop_kind"])
        self.assertIn(f"{len(meter.request_body(raw))} bytes", result["stopped"])
        self.assertIn("maximum 500 bytes", result["stopped"])
        self.assertNotIn("sensitive", str(stored))
        self.assertEqual(stored["calls"], [])
        self.assertFalse(self.calls)

    def open(self, name="builder"):
        return json.loads(self.meter.dispatch("/start", self.meter.control, {"station": name}, self.send))

    def finish(self, session, **extra):
        return json.loads(self.meter.dispatch("/finish", self.meter.control, dict(session, **extra), self.send))

    def test_a_lost_dispatch_can_be_repeated_and_stays_paid(self):
        def outage(route, body):
            raise meter.ProviderError("provider HTTP 503 api_error_status=503", 503)
        session = self.open("review")
        with self.assertRaises(meter.ProviderLost):
            self.meter.dispatch("/responses", session["key"], request(), outage)
        with self.assertRaises(ValueError):
            self.meter.dispatch("/responses", session["key"], request(), self.send)
        result = self.finish(session)
        self.assertEqual(result["stop_kind"], "infrastructure")
        self.assertIn("HTTP 503", result["stopped"])
        self.assertIsNone(result["usage"])
        self.assertEqual(result["usage_bound"], dict(input_tokens=10, output_tokens=40))
        self.meter.parts["review"] = 100
        self.meter.tokens = 150
        session = self.open("review")
        self.meter.dispatch("/responses", session["key"], request(), self.send)
        self.assertEqual(self.finish(session)["usage"], dict(input_tokens=10, output_tokens=15))
        self.assertEqual([r["tokens"] for r in self.meter.rows], [50, 25])

    def test_a_client_that_never_asked_is_infrastructure_only_when_it_failed(self):
        result = self.finish(self.open(), client_failed=True)
        self.assertEqual((result["stop_kind"], result["requests"]), ("infrastructure", 0))
        self.assertEqual(result["usage_bound"], dict(input_tokens=0, output_tokens=0))
        self.assertEqual(self.finish(self.open())["stopped"], "No measured Astra request")
        with self.assertRaises(ValueError):
            self.open()

    def test_deterministic_refusals_and_bound_violations_stay_final(self):
        def refuse(route, body):
            raise meter.ProviderError("provider HTTP 401 api_error_status=401", 401)
        for send, kind in ((refuse, "provider_refused"), (lambda *_: event(11, 5), "provider_bound_violation")):
            self.meter = self.budget(100, 100)
            session = self.open()
            with self.assertRaises(ValueError):
                self.meter.dispatch("/responses", session["key"], request(), send)
            self.assertEqual(self.finish(session)["stop_kind"], kind)
            with self.assertRaises(ValueError):
                self.open()

    def test_the_client_hears_why(self):
        with meter.ThreadingHTTPServer(("127.0.0.1", 0), meter.Handler) as srv:
            srv.budget, srv.send = self.meter, lambda *_: event(11, 5)
            threading.Thread(target=srv.serve_forever, daemon=True).start()
            try:
                conn = meter.http.client.HTTPConnection("127.0.0.1", srv.server_port)
                conn.request("POST", "/responses", json.dumps(request()),
                             {"Authorization": "Bearer " + self.open()["key"]})
                response = conn.getresponse()
                error = json.loads(response.read())["error"]
                conn.close()
            finally:
                srv.shutdown()
        self.assertEqual((response.status, error["kind"]), (403, "provider_bound_violation"))
        self.assertIn("reported 11 input", error["reason"])

    def test_one_sizing_for_the_broker_and_the_factory(self):
        from anvil.production import dispatches
        cfg = json.loads((Path(__file__).resolve().parents[1]/"anvil.yaml").read_text())
        policy = dict(visual=dict(engine="astra-broker", batch_frames=True, free=False, components={"hero":"pose"}),
                      fixed_fee_cents={"visual_judge":25, "builder":169}, station_cents={"visual_judge":200, "builder":1014},
                      builder_attempts=6, experimental=True)
        profile = dict(verified=True, stations=dict(visual_judge=self.visual_fixture(), builder=self.profile))
        plan = meter.funded_plan(profile, policy, cfg, (1600, 6000))
        counts = dispatches(policy, sizes=cfg["servable"]["breakpoints"])
        self.assertEqual({k: v[0] for k, v in plan.items()}, counts)
        self.assertEqual(counts, {"builder": 6, "visual_judge": 8})
        policy.update(experimental=False, station_cents=dict(policy["station_cents"], visual_judge=199))
        with self.assertRaisesRegex(ValueError, "partition"):
            meter.funded_plan(profile, policy, cfg, (1600, 6000))

    def test_setup_check_follows_the_broker_on_experimental_orders(self):
        from check_meter import check
        cfg = json.loads((Path(__file__).resolve().parents[1]/"anvil.yaml").read_text())
        policy = dict(cap_cents=500, builder_attempts=6, fixed_fee_cents={"builder":169})
        profile = dict(self.profile, max_input_tokens=52096)
        with self.assertRaisesRegex(ValueError, "Insufficient station funding"):
            check(profile, policy, cfg)
        with patch("sys.stderr") as stderr:
            check(profile, dict(policy, experimental=True), cfg)
        self.assertIn("Insufficient station funding", str(stderr.write.call_args_list))

    def test_partitions_hold_the_planned_rounds(self):
        cfg = json.loads((Path(__file__).resolve().parents[1]/"anvil.yaml").read_text())
        budget = meter.Budget(cfg, 2000, 1600, 6000, self.path.with_name("rounds"))
        plan = [("builder", 52096, 13000, (26000, 4000), 8), ("visual_judge", 9600, 1536, (8847, 1178), 10),
                ("test-writer", 28525, 8192, (3507, 4500), 2),
                ("spec-writer", 16651, 8192, (1675, 1567), 2), ("intake", 6852, 2048, (6852, 2048), 2)]
        plan += [(r, 42000, 4608, (36500, 2900), 3) for r in ("reviewer-tests", "reviewer-ux", "reviewer-design")]
        plan += [(r, bound, 1024, (bound // 2, 1024), n) for r, bound, n in
                 (("reviewer-spec", 24000, 3), ("reviewer-security", 12288, 1), ("reviewer-architecture", 12288, 1))]
        for role, bound, output, used, rounds in plan:
            for _ in range(rounds):
                budget.reserve_call(role, bound, output, lambda n, used=used: ("ok", dict(
                    input_tokens=used[0], output_tokens=used[1], total_tokens=sum(used))), minimum=output)

    def test_no_second_copy_of_the_ceiling(self):
        root = Path(__file__).resolve().parents[1]
        for name in ("tools/configure_operator.sh", ".github/workflows/umbral-readiness.yml"):
            text = (root / name).read_text()
            self.assertIn("MAX_CENTS", text)
            self.assertNotRegex(text, r"ASTRA_CAP_CENTS:\d|<= 1000|\"1000\"")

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
