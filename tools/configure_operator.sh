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
[[ "$(gh api "$env_api" --jq '.deployment_branch_policy.custom_branch_policies')" == true ]] || exit 1
[[ "$(gh api "$env_api/deployment-branch-policies" --jq '.total_count')" == 1 ]] || exit 1
[[ "$(gh api "$env_api/deployment-branch-policies" --jq '[.branch_policies[] | select(.type=="branch" and .name=="anvil/run-wo-gh-*")] | length')" == 1 ]] || {
  echo 'Set the deployment branch rule first'; exit 1;
}
gh api "$env_api/secrets/ANVIL_OPERATOR_TOKEN" --silent
# The broker owns the ceiling. Repeating it here is how the two drifted apart.
ceiling=$(PYTHONPATH="$(dirname "$0")${PYTHONPATH:+:$PYTHONPATH}" python3 -c 'from astra_budget import MAX_CENTS; print(MAX_CENTS)')
cap=$(gh variable get ASTRA_CAP_CENTS --repo "$project")
[[ "$cap" =~ ^[1-9][0-9]{0,6}$ && "$cap" -le "$ceiling" ]] || { echo "ASTRA_CAP_CENTS must be 1 to $ceiling"; exit 1; }
for pair in ASTRA_INPUT_CENTS_PER_MILLION:1600 ASTRA_OUTPUT_CENTS_PER_MILLION:6000; do
  [[ "$(gh variable get "${pair%:*}" --repo "$project")" == "${pair#*:}" ]] || exit 1
done
umask 077
bundle_file=$(mktemp)
trap 'rm -f "$bundle_file"' EXIT
gh api -H 'Accept: application/vnd.github.raw+json' "repos/$repo/contents/umbral/wo-gh-1/operator.json?ref=main" > "$bundle_file"
gh variable get ASTRA_METER_PROFILE --repo "$project" |
  python3 "$(dirname "$0")/check_meter.py" "$bundle_file"
digest=$(CAP="$cap" python3 -c 'import hashlib,json,os,sys
raw=sys.stdin.buffer.read()
bundle=json.loads(raw)
policy=bundle["policy"]
if not (policy["isolated_runtime"]["isolation_verified"] is True and policy["holdouts"]
        and 0 < policy["cap_cents"] <= int(os.environ["CAP"]) and all(bundle.get(k) for k in ("launcher","probe","judge","release"))):
    sys.exit("Incomplete policy")
print(hashlib.sha256(raw).hexdigest())' < "$bundle_file")
current=$(gh variable list --repo "$project" --json name,value --jq '.[] | select(.name=="ANVIL_OPERATOR_REPO") | .value')
[[ -z "$current" || "${current,,}" == "${repo,,}" ]] || { echo 'Refusing to relocate an existing ledger'; exit 1; }
echo "Verify approved SHA256 $digest"
read -r -p 'Enter the digest of the independently reviewed file: ' expected
[[ "$expected" == "$digest" ]] || exit 1
gh variable set ANVIL_OPERATOR_REPO --repo "$project" --body "$repo"
gh variable set ANVIL_OPERATOR_SHA256 --repo "$project" --body "$digest"
echo 'Operator configuration recorded. Verify the environment token and meter before execution.'
