# Astra spending controls for Umbral

The execution workflow requires three numeric Actions repository variables. Each
must be a positive integer. Leaving any value blank disables paid execution.

| Variable | Meaning |
| --- | --- |
| ASTRA_CAP_CENTS | Owner-approved ceiling in US cents per order |
| ASTRA_INPUT_CENTS_PER_MILLION | Upper bound in cents per million input tokens |
| ASTRA_OUTPUT_CENTS_PER_MILLION | Upper bound in cents per million output tokens |

Use contractual maxima including gateway markup, long contexts, reasoning
and any rounding. Count cached input at the full rate. Do not enable this
route if the provider charges unmodeled fees. The ceiling applies to Astra
inference. GitHub Actions compute and unrelated account traffic are separate.

## Cloudflare Unified Billing only

Use CF_AI_API_TOKEN for the unified Responses endpoint. No separate provider
key or remote input count is used. The broker refuses rates below 1600/6000.
At $5, intake gets $0.125. With the minimum 16 output tokens at these rates,
the verified input ceiling must fit within 7,752 tokens for the first call.

Keep ASTRA_METER_PROFILE unset until a trusted operator verifies a provider
guarantee and authenticates paired historical request and billing records.
This additional Actions variable is a JSON object with these fields.

- route equals tools.astra_budget.ROUTE (unified URL plus /responses# and gateway ID).
- model equals openai/gpt-6.3-astra. contract_url references the applicable
  HTTPS guarantee. verified is the operator's boolean attestation.
- max_request_bytes bounds Python json.dumps(body).encode() including the
  requested output limit. max_input_tokens must be a guaranteed upper bound
  across every permitted body of this size, including tools, media and framing.
  The broker reserves that full amount. A typical context limit may be too high.
- receipts is a nonempty array of provider records with distinct id, route,
  model, request_bytes, input_tokens, output_tokens, total_tokens and
  cost_microcents (integer USD times 100,000,000 rounded up). Supply no prompts
  or secrets. Samples can disprove the contract. They cannot establish it.
  The broker checks consistency locally and trusts operator provenance.

## Gateway policy

Stage [the policy](astra-policy.json) in arananet-ai-gateway Policies with
an administrator. It pools ANVIL Astra traffic across runs at $5 per UTC day.
Test the tagged model, unrelated traffic and untagged requests before applying.
Check other policies for conflicting allowances. Enabling policies can deny
unmatched traffic. Confirm metadata reaches the gateway on the unified route.
Keep edit permissions out of CI. Policy propagation and spend tracking can lag.

The broker snapshots station limits before the line starts. The effective
token ceiling is the lower of the filed limit and 2,000,000 raw tokens.
Each station gets its filed fraction of the dollar ceiling, rounded down to
millionths of a cent. Unspent capacity stays in that station. Calls serialize
across sessions. Every call reserves the full input cost plus the smaller of
the requested output limit (default 16,384) and remaining funded capacity.
A timeout or malformed response leaves the reservation outstanding and
blocks further calls. Retries within a station share its partition. Ordinary GitHub
reruns and fresh executions that reuse an existing ledger are refused.

The workflow uploads astra-budget.json as an artifact on normal exit or
failure. It contains no prompt or response text. The issue report includes
the conservative exposure in dollars, including unsettled calls. Production keeps
the authoritative ledger under ANVIL_POLICY_DIR, even if artifact upload fails.

## Production and recovery

Use the production setup in anvil-factory docs/OUTCOME-CONTROLS.md. Set
ANVIL_OPERATOR_RUNNER to a trusted ephemeral runner label and ANVIL_POLICY_DIR
to durable project-specific storage outside the workspace. Restrict the
runner and execution branches to trusted maintainers. Standard hosted jobs
cannot access this storage and will stop before paid work.

Use an operator-owned isolated_runtime launcher to run the station wrapper
and isolate the builder from the controller, operator files and credentials.
The launcher receives the packet and output paths. It must preserve the
broker handoff to the trusted wrapper and deny direct provider access.
The repository wrapper by itself cannot establish isolation. Keep the
operator cap within the owner limit. The broker tests a minimum of one
request per funded model station and one per builder attempt before spend.
This is a lower bound on demand. Retries still need their own reservations.

For recovery restore the exact worktree, run report and external checkpoint,
then dispatch recover_builder on the same order. The profile, policy, order,
rates and partitions must match. A settled ledger reopens under a process lock.
An unresolved reservation or stopped ledger requires operator reconciliation.
The runner must support POSIX locking. The ledger alone cannot restore lost
product files. Offline tests use `PYTHONPATH=.anvil-factory python3 tests/astra_budget_test.py`.
