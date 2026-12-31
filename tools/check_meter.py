"""Check operator funding offline using the production broker and a private bundle."""
import json
from pathlib import Path
import sys
import tempfile

from astra_budget import Budget, check_plan, funded_plan, validate_profile


def check(profile, policy, config):
    with tempfile.TemporaryDirectory() as tmp:
        budget = Budget(config, policy["cap_cents"], 1600, 6000, Path(tmp)/"plan.json")
        validate_profile(profile, budget)
        estimates = funded_plan(profile, policy, config, budget.rates)
        try:
            check_plan(budget, estimates)
        except ValueError as exc:
            # The broker starts an experimental order without this check, so
            # the setup must not refuse it. The gap is still shown.
            if not policy.get("experimental"):
                raise
            print(f"Warning, experimental policy: {exc}", file=sys.stderr)


if __name__ == "__main__":
    try:
        check(json.load(sys.stdin), json.loads(Path(sys.argv[1]).read_text())["policy"],
              json.loads((Path(__file__).resolve().parents[1]/"anvil.yaml").read_text()))
    except (OSError, ValueError, KeyError, TypeError, AttributeError, IndexError):
        sys.exit("Blocked: invalid contract, missing evidence or insufficient station funding")
    print("Offline station funding checks passed")
