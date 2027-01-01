"""The rehearsal's own rules. The full rehearsal runs before every paid run."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import rehearsal  # noqa: E402


def body(text):
    return dict(input=[dict(content=[dict(type="input_text", text=text)])])


class Rehearsal(unittest.TestCase):
    def test_builds_then_corrects_only_what_the_judge_refused(self):
        answer = rehearsal.answers(ROOT / rehearsal.FIXTURE)
        first = answer("builder", body("build"))
        self.assertTrue(first["source"].endswith(rehearsal.MARK))
        again = "x\nCurrent index.html (literal source follows):\n" + first["source"]
        self.assertEqual(answer("builder", body(again))["edits"], [])
        asked = body(json.dumps(dict(frames=["a"], rubric=["r"], components=dict(c="d"))))
        self.assertEqual(answer("visual_judge", asked)["rows"][0][2], [7, 7])
        self.assertEqual(len(answer("builder", body(again))["edits"]), 1)
        self.assertEqual(answer("visual_judge", asked)["rows"][0][2], [9, 9])

    def test_starts_from_a_delivered_product_with_one_change(self):
        source = (ROOT / rehearsal.FIXTURE / "index.html").read_text()
        edit, = rehearsal.answers(ROOT / rehearsal.FIXTURE)("builder", body("x" + rehearsal.SOURCE + source))["edits"]
        self.assertEqual(source.count(edit["before"]), 1)
        self.assertTrue(source.replace(edit["before"], edit["after"]).endswith(rehearsal.MARK))

    def test_without_a_good_product_nothing_is_spent(self):
        with tempfile.TemporaryDirectory() as tmp, self.assertRaisesRegex(ValueError, "last good product"):
            rehearsal.rehearse(Path(tmp), Path(tmp), None, "order.json")

    def test_a_failed_station_is_named(self):
        report = dict(verdict="budget_exceeded", steps=[dict(station="reviewer-tests", status="failed",
                                                             detail="requires 26424437 bytes")],
                      outcome=dict(attempts=[dict(holdouts="fail")]))
        real = subprocess.run

        def line(command, **kwargs):
            if command[0] == "git":
                return real(command, **kwargs)
            run = Path(kwargs["cwd"]) / "runs/wo-gh-1"
            run.mkdir(parents=True)
            (run / "report.json").write_text(json.dumps(report))
            return subprocess.CompletedProcess(command, 1)

        class Free:
            control, stop = "c", None
        with tempfile.TemporaryDirectory() as tmp, patch.object(rehearsal.subprocess, "run", line):
            with self.assertRaises(ValueError) as caught:
                rehearsal.rehearse(ROOT, Path(tmp), lambda where: Free(), "order.json")
        self.assertIn("reviewer-tests: requires 26424437 bytes", str(caught.exception))
        self.assertIn("hidden scenario", str(caught.exception))


class FullSize(unittest.TestCase):
    def test_the_rehearsed_game_is_as_large_as_allowed(self):
        size = len(rehearsal.padded("<html></html>").encode())
        self.assertTrue(38000 < size <= rehearsal.FULL)

    def test_tokens_count_text_and_patches(self):
        import base64, io
        from PIL import Image
        out = io.BytesIO()
        Image.new("RGB", (65, 32)).save(out, "PNG")
        url = "data:image/png;base64," + base64.b64encode(out.getvalue()).decode()
        content = [dict(type="input_text", text="x" * 2800), dict(type="input_image", image_url=url)]
        self.assertEqual(rehearsal.tokens(dict(input=[dict(content=content)])), 1003)


if __name__ == "__main__":
    unittest.main()
