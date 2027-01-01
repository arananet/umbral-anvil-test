#!/usr/bin/env bash
# Read-only admission check for a fresh run. Never use for checkpoint recovery.
set -euo pipefail
candidate=${1:-origin/anvil/run-wo-gh-1}
base=${2:-origin/main}
reviewed=$(git rev-parse --verify --end-of-options "$base^{commit}")
run=$(git rev-parse --verify --end-of-options "$candidate^{commit}")
if ! git diff --exit-code --name-status "$reviewed" "$run" --; then
  echo "Fresh execution blocked. The execution tree differs from reviewed main." >&2
  echo "Preserve previous evidence in history and prepare a clean tree before dispatch." >&2
  exit 1
fi
for path in design/DESIGN.md design/tokens.json design/reference/umbral.jpg design/reference/scenes/390x844-changed.jpg tools/astra_budget.py work-orders/issue-1.json; do
  git cat-file -e "$run:$path" || exit 1
done
echo "Clean execution tree $run matches reviewed $reviewed. No dispatch performed."
