"""Run offline from the project root with the factory on PYTHONPATH."""
import json
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from anvil import journey, review_contract

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from tools.astra_station import save_review


def check():
    settings = json.loads(Path("anvil.yaml").read_text())
    progress = settings["journey_progress"]["wo-gh-1"]
    plan = {"entry": "#home", "progress": progress}
    for phase, button, label in [
        ("changed", "start", "Playing"), ("failure", "miss", "Lost"),
        ("recovery", "retry", "Playing"), ("complete", "finish", "Won")
    ]:
        plan[phase] = dict(actions=[dict(click="#" + button)], visible="#" + label, text=label)
    with TemporaryDirectory() as folder:
        root = Path(folder)
        (root / "index.html").write_text("""
        <output id="objective-count">0 / 2</output>
        <section id="home"><button id="start">Begin</button></section>
        <section hidden><span id="Playing">Playing</span><button id="miss">Miss</button>
        <button id="finish">Finish</button></section>
        <section hidden><span id="Lost">Lost</span><button id="retry">Retry</button></section>
        <section hidden><span id="Won">Won</span></section>
        <script>
        window.__umbral={goalCollected:0,goalTotal:2,screenX:640,screenY:400,start(){}}
        document.onclick=e=>{
          const [index,count]={start:[1,0],miss:[2,1],retry:[1,1],finish:[3,2]}[e.target.id]
          document.querySelectorAll('section').forEach((s,i)=>s.hidden=i!==index)
          __umbral.goalCollected=count
          document.querySelector('output').textContent=count+' / 2'
        }
        </script>""")
        moving = settings["servable"]["motion"]["reference"]
        (root / moving).parent.mkdir(parents=True)
        (root / moving).write_bytes(Path(moving).read_bytes())
        _, traces = journey.capture(root, root / "evidence", settings["servable"], plan)
        if len(traces) != 2 or any(t["states"][-1]["outcome"]["current"] != 2 for t in traces):
            raise ValueError("Missing phone or desktop objective evidence")
        if not (root / "evidence/scenes-motion.png").is_file():
            raise ValueError("Missing the character in motion")
        station = "reviewer-tests"
        text = json.dumps(dict(station=station, verdict="pass", findings=["Observed recovery"],
                               evidence=[dict(path="trace.json", observation="Won after retry")]))
        save_review(root / (station + ".output.md"), station, text)
        review_contract.validate((root / (station + ".review.json")).read_text(), station, ["trace.json"])


if __name__ == "__main__":
    check()
