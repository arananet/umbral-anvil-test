#!/usr/bin/env bash
# Run on a trusted admin workstation after approving the private bundle.
set -euo pipefail
project=arananet/umbral-anvil-test
repo=${1:?Supply the existing operator repository as owner/name}
[[ "$repo" =~ ^[a-zA-Z0-9_-]+/[a-zA-Z0-9_.-]+$ && "${repo,,}" != "$project" ]] || exit 2
[[ "$(gh api "repos/$repo" --jq '.private')" == true ]] || { echo 'Private repository required'; exit 1; }
env_api="repos/$project/environments/anvil-production"
[[ "$(gh api "$env_api" --jq '[.protection_rules[] | select(.type=="required_reviewers") | .reviewers[]] | length')" -gt 0 ]] || {
  echo 'Set required reviewers on anvil-production first'; exit 1;
}
[[ "$(gh api "$env_api/deployment-branch-policies" --jq '[.branch_policies[] | select(.name=="anvil/run-wo-gh-*")] | length')" == 1 ]] || {
  echo 'Set the deployment branch rule first'; exit 1;
}
digest=$(gh api -H 'Accept: application/vnd.github.raw+json' "repos/$repo/contents/umbral/wo-gh-1/operator.json?ref=main" |
  python3 -c 'import hashlib,json,sys
raw=sys.stdin.buffer.read()
bundle=json.loads(raw)
policy=bundle["policy"]
if not (policy["isolated_runtime"]["isolation_verified"] is True and policy["holdouts"]
        and 0 < policy["cap_cents"] <= 500 and all(bundle.get(k) for k in ("launcher","probe","judge","release"))):
    sys.exit("Incomplete policy")
print(hashlib.sha256(raw).hexdigest())')
current=$(gh variable list --repo "$project" --json name,value --jq '.[] | select(.name=="ANVIL_OPERATOR_REPO") | .value')
[[ -z "$current" || "${current,,}" == "${repo,,}" ]] || { echo 'Refusing to relocate an existing ledger'; exit 1; }
echo "Verify approved SHA256 $digest"
read -r -p 'Enter the digest of the independently reviewed file: ' expected
[[ "$expected" == "$digest" ]] || exit 1
gh variable set ANVIL_OPERATOR_REPO --repo "$project" --body "$repo"
gh variable set ANVIL_OPERATOR_SHA256 --repo "$project" --body "$digest"
echo 'Operator configuration recorded. Verify the environment token and meter before execution.'
