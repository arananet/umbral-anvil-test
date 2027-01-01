"""No provider keys, network, real approvals or paid dispatches."""
import base64
import hashlib
from unittest.mock import patch
import json
from pathlib import Path
import shutil
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import hosted_policy as hosted
import astra_budget as broker
import anvil
from anvil import iteration


class Store:
    sha = None
    fail = False

    def write(self, data, previous):
        if self.fail or previous != self.sha:
            raise OSError("Conditional write rejected")
        self.data = data
        self.sha = hashlib.sha256(data).hexdigest()
        return self.sha

    def read(self, key):
        return self.data, self.sha


class Hosted(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.store = Store()
        self.remote = hosted.RemoteLedger(self.store)
        self.path = self.root / "ledger"

    def test_private_only(self):
        with patch.object(hosted.GitHubStore, "api", return_value={"private": False}):
            with self.assertRaises(ValueError):
                hosted.GitHubStore("org/vault", "fixture")

    def test_contents_protocol(self):
        with patch.object(hosted.GitHubStore, "api") as api:
            api.side_effect = [dict(private=True, full_name="org/vault"),
                               dict(content=dict(sha="first")),
                               dict(content=dict(sha="second")),
                               dict(type="file", size=3, encoding="none", sha="second"),
                               dict(size=3, encoding="base64", content="YWJj", sha="second")]
            store = hosted.GitHubStore("org/vault", "fixture")
            sha = store.write(b"original", None)
            self.assertNotIn("sha", api.call_args.args[1])
            store.write(b"abc", sha)
            self.assertEqual(api.call_args.args[1]["sha"], "first")
            self.assertEqual(store.read("ledger.json"), (b"abc", "second"))

    def test_create_conflict_and_stale_writer(self):
        self.path.write_bytes(b"first")
        self.remote.checkpoint(self.path)
        second = hosted.RemoteLedger(self.store)
        with self.assertRaises(OSError):
            second.checkpoint(self.path)
        restored = self.root / "restored"
        second.restore(restored)
        self.assertEqual(restored.read_bytes(), b"first")
        # Same content still needs an exclusive writer.
        self.remote.checkpoint(self.path)
        with self.assertRaises(OSError):
            second.checkpoint(restored)

    def test_restore_protected_files(self):
        import sqlite3
        with sqlite3.connect(self.root / "charges.sqlite") as db:
            db.execute("CREATE TABLE charges (usd INTEGER)")
            db.execute("INSERT INTO charges VALUES (5)")
        db.close()
        (self.root / "wo-gh-1.checkpoint").write_bytes(b"saved")
        self.path.write_bytes(b"original")
        self.remote.checkpoint(self.path)
        dest = self.root / "new"
        dest.mkdir()
        self.remote.restore(dest / "ledger")
        self.assertEqual((dest / "wo-gh-1.checkpoint").read_bytes(), b"saved")
        db = sqlite3.connect(dest / "charges.sqlite")
        self.assertEqual(db.execute("SELECT usd FROM charges").fetchone()[0], 5)
        db.close()

    def budget(self):
        cfg = dict(efficiency=dict(max_run_tokens=100, station_budgets=dict(builder=100)))
        return broker.Budget(cfg, 1, 10, 10, self.path, remote=self.remote)

    def test_outage_prevents_dispatch(self):
        budget = self.budget()
        self.store.fail = True
        with self.assertRaises(OSError):
            budget.reserve_call("builder", 10, 20, self.fail)
        self.assertTrue(budget.stop)

    def test_reservation_then_receipt(self):
        budget = self.budget()
        def generate(n):
            self.assertEqual(json.loads(base64.b64decode(json.loads(self.store.data)["ledger"]))["calls"][0]["status"], "reserved")
            return "ok", dict(input_tokens=7, output_tokens=2, total_tokens=9)
        budget.reserve_call("builder", 10, 20, generate)
        self.assertEqual(json.loads(base64.b64decode(json.loads(self.store.data)["ledger"]))["calls"][0]["status"], "settled")

    def test_interruption_keeps_reservation(self):
        budget = self.budget()
        with self.assertRaises(TimeoutError):
            budget.reserve_call("builder", 10, 20, lambda n: (_ for _ in ()).throw(TimeoutError()))
        self.assertEqual(json.loads(base64.b64decode(json.loads(self.store.data)["ledger"]))["calls"][0]["status"], "reserved")

    def test_stale_pins_are_named_before_spending(self):
        with self.assertRaisesRegex(ValueError, "SHA256 is 000000000000 and the stored bundle is"):
            hosted.materialize(self.root, self.root, b"{}", "0"*64)
        self.store.data = b'{"verified": true}'
        hosted.require_reviewed_meter(self.store, '{ "verified":true }')
        with self.assertRaisesRegex(ValueError, "ASTRA_METER_PROFILE differs"):
            hosted.require_reviewed_meter(self.store, '{"verified": false}')

    def test_draft_disabled(self):
        profile = json.loads((ROOT / "docs/operator-draft/meter.json").read_text())
        self.assertEqual(profile["route"], broker.ROUTE)
        with self.assertRaises(ValueError):
            broker.verified_bound(profile, broker.ROUTE, broker.MODEL, (1600, 6000), 1)

    def test_provision_fixture(self):
        project = self.root / "project"
        for name in ("design/reference/umbral.jpg", "work-orders/issue-1.json", "anvil.yaml"):
            (project / name).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(ROOT / name, project / name)
        (project / ".anvil-factory").symlink_to(Path(anvil.__file__).resolve().parents[1])
        bundle = json.loads((ROOT / "docs/operator-draft/operator.json").read_text())
        for key in ("launcher", "probe", "judge", "release"):
            bundle[key] = "#!/bin/sh\nexit 1\n"
        cfg = bundle["policy"]
        cfg["fixed_fee_cents"] = dict.fromkeys(cfg["station_cents"], 1)
        cfg["isolated_runtime"]["isolation_verified"] = True
        cfg["visual"]["free"] = True
        shutil.copytree(ROOT / "design/reference/scenes", project / "design/reference/scenes")
        digest = lambda name: hashlib.sha256((ROOT / "design/reference/scenes" / name).read_bytes()).hexdigest()
        cfg["visual"]["sha256"] = digest("390x844-changed.jpg")
        cfg["visual"]["scenes"] = {key: dict(reference="scene-" + name, sha256=digest(name))
                                   for key in iteration.scenes(ROOT) for name in [key.replace("/", "-") + ".jpg"]}
        cfg["holdouts"] = [dict(input="fixture", expected="ok")]
        raw = json.dumps(bundle).encode()
        with self.assertRaises(ValueError):
            hosted.materialize(project, self.root, raw, "invalid")
        result = hosted.materialize(project, self.root, raw, hashlib.sha256(raw).hexdigest())
        self.assertEqual(result.cap, 500)
        self.assertEqual(len(list(self.root.glob("scene-*.jpg"))), 10)
        (project / "design/reference/scenes/1280x800-complete.jpg").write_bytes(b"another ending")
        with self.assertRaisesRegex(ValueError, "every reference scene"):
            other = self.root / "other"
            other.mkdir()
            hosted.materialize(project, other, raw, hashlib.sha256(raw).hexdigest())


if __name__ == "__main__":
    unittest.main()
