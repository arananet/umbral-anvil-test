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
At $10, intake gets $0.25. With the minimum 16 output tokens at these rates,
the verified input ceiling must fit within 15,565 tokens for the first call.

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

Leave ANVIL_OPERATOR_RUNNER unset for GitHub-hosted Ubuntu. The broker
creates a 0700 directory under RUNNER_TEMP and sets ANVIL_POLICY_DIR for
the factory process. It retrieves the approved bundle from a separate private GitHub repository.
Self-hosted execution still needs a durable ANVIL_POLICY_DIR mount.

### Hosted setup for wo-gh-1

1. Start with [the operator draft](operator-draft/operator.json). Keep the
   completed file private. Supply distinct private tests and executable
   UTF-8 scripts for launcher, probe, judge and release. Follow the contracts
   in anvil-factory docs/OUTCOME-CONTROLS.md. The probe receives a project
   path and a scenario on stdin. Exercise the running game in isolation.
   The judge receives PNG comparisons and must return scores and feedback.
   Verify isolation before attesting it. Approve the proposed reference
   (the unmodified mobile forest screenshot from anvil-arcade e138886),
   two builder attempts, three repeats, five owner minutes and partitions.
   Supply contractual station fees. Fund visual grading within the cap
   or attest free execution only for an actually free judge.
2. Choose a private GitHub repository accessible only to operators. Its
   name is configurable. Keep builder and project credentials out of it.
   Store the approved bytes at umbral/wo-gh-1/operator.json on main.
   Configure the anvil-production GitHub Environment with required reviewers
   and restrict deployment branches to anvil/run-wo-gh-*. The workflow
   reference alone does not create reviewer rules. From a trusted admin
   workstation run `bash tools/configure_operator.sh OWNER/PRIVATE_REPO`.
   This verifies the environment and private repository, reads the policy
   digest and sets ANVIL_OPERATOR_REPO and ANVIL_OPERATOR_SHA256. The script
   never creates a repo or triggers execution. Use the environment secret
   ANVIL_OPERATOR_TOKEN for a fine-grained token limited to Contents read
   and write on the operator repository only. Never use a personal token
   with broad scope. GITHUB_TOKEN from Umbral cannot reach another repo.
   Keep execution branches and workflow edits restricted to maintainers.
3. Fill [the disabled meter draft](operator-draft/meter.json) from the provider
   guarantee and redacted receipts described above. Set ASTRA_METER_PROFILE
   only after verification. Neither draft authorizes generation.
4. Run the offline readiness workflow. Its status only reports configuration
   presence and offline fixtures. Independently verify storage permissions,
   adapters and the metering contract before starting a paid order.

The broker creates umbral/wo-gh-1/ledger.json conditionally and requires the
previous GitHub file SHA for every update. Writes include a fresh version, the reservation
ledger, and available SQLite charges and builder checkpoint. A stale writer,
failed write or oversized snapshot stops dispatch. Never delete the file to
retry. Prevent force pushes or deletion on main. The ledger path and
repository must remain stable across retries. Git history retains old versions. Product files, approval and release records are
outside this snapshot. Recovery needs the original worktree and report.
The source and execution branches must agree on tools, workflow files,
configuration, the order and reference. The existing local directory path
still applies on a dedicated runner.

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

## Separate station contracts

A single verified profile still works. Alternatively ASTRA_METER_PROFILE
can contain a boolean verified and a stations object keyed by each paid
station ID. Each value must be a complete independently attested profile
as described above. Both verification levels must be true. No default is
used for missing stations. Planning and dispatch select the same profile
using the controller's station ID. The ledger identity binds the full map.

An operator can check the private file before configuring GitHub with
`PYTHONPATH=/path/to/anvil-factory python3 tools/check_meter.py /path/to/operator.json < meter.json`.
Export the same PYTHONPATH when running configure_operator.sh. Use a trusted
checkout of the factory. Setup checks the protected environment, token
metadata, exact rates and funded profile before writing either pin.

At the current rates a two-attempt builder can reserve 111815 input tokens
per attempt with 16 output tokens, while intake can reserve only 15565.
These funding limits are not provider guarantees. Never infer byte counts
from tokens, relabel gateway routes or attest a profile from sample maxima.

## Opt-in independent visual review

The order keeps 2M tokens. Allocate 200,000 to visual_judge for four
25-cent replays, 676,000 to builder, 170,000 to test-writer, 194,000 to reviewer-tests,
177,500 each to design and UX and 75,000 per text reviewer. Require 3072 output
tokens for design and UX, 1536 for tests and 384 for architecture, security and spec.
At 40000 input tokens, each design and UX request reserves $0.82432 of $1.775,
so two rounds fit at the use expected from reviewer-tests.
Set ASTRA_CAP_CENTS to the cap of the signed policy, at most MAX_CENTS in
tools/astra_budget.py (2000). The setup script and the readiness workflow read
that constant. A lower daily gateway policy can still block a run.

Each replay requires one high-detail JPEG anchor plus ten high-detail PNG
frames in a single Unified Billing request. The station profile must use
scope umbral-replay-high-v1, max_request_bytes 33554432, max_input_tokens
9600 and planned_output_tokens 1536. Supply at least three distinct genuine
receipts marked high_detail_images 11. The original trials reached their
768 output limit, so they measure input exposure but do not prove that
a 1536-token response will be complete.

At 1600/6000 cents per million, the broker reserves 24,576,000 microcents
per call ($0.24576) with no cache discount. Four calls reserve $0.98304.
Any rates or scope outside the approved budget must fail before dispatch.
The owner must verify billing coverage including any cache writes and the
input bound for allowed frames. A measured sample is not a guarantee.
Never change the partition map of an in-flight order.

## Request admission and spend

Admission measures the serialized Responses body after runtime defaults are
applied. The provider transport uses the same serializer. A request outside
the attested byte limit is refused before reservation. The ledger and finish
receipt carry a safe reason with actual and allowed bytes. Only a depleted
dollar or token partition produces a budget stop. Never retry a stopped ledger as new.

## Lost requests and final stops

The broker stops on every failure and says which kind it was in stop_kind.

| stop_kind | Cause | Next dispatch |
| --- | --- | --- |
| infrastructure | HTTP 408, 425, 429 or 5xx, a broken connection, an answer cut before its usage, or a client that ended before asking | Allowed when the controller opens it, four losses per order |
| provider_refused | Any other provider status, such as 401 or 402 | Refused |
| provider_bound_violation | More tokens reported than attested. The reason gives both numbers | Refused |
| request_refused, budget_exceeded | The request or the partition does not fit | Refused |
| metering_failed | The ledger could not be saved or the usage is not valid | Refused |

A lost request keeps its full reservation, because the provider may have billed
it. Its ledger row stays reserved with a lost reason, and a restored ledger
accepts it. An unexplained reservation still needs operator reconciliation.
The finish receipt includes usage_bound, the measured or reserved maximum.
The reasons contain sizes, statuses and station names, never request content.

The number of dispatches per station comes from anvil.production.dispatches in
the factory. The broker only adds the token contract.

The signed policy can declare request_requirements per model station. Each
entry specifies bytes and output_tokens. Funding checks the complete envelope
against the station profile, fixed fee and total partition for every planned
call. Dispatch rejects larger bodies or a different output request and cannot
quietly reduce the funded output. Existing profiles still require attestation.

### Check the exact execution revision before a fresh launch

A workflow dispatch uses the selected branch even after changes merge to main.
Refresh both remote references and check the committed trees before requesting
a fresh execution. Run this from a trusted checkout.

```sh
git fetch origin refs/heads/main:refs/remotes/origin/main refs/heads/anvil/run-wo-gh-1:refs/remotes/origin/anvil/run-wo-gh-1
tools/check_run_ref.sh
```

To verify a local candidate before an authorized push, pass its commit as
the first argument. The comparison includes generated artifacts, the factory
gitlink and design inputs. It never edits a branch or opens a ledger.
Recovery uses the original protected checkpoint and has a separate procedure.
A clean tree still needs the reviewed operator, funding and environment gate.
