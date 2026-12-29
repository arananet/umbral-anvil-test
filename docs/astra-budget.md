# Astra spending controls for Umbral

The execution workflow requires three Actions repository variables. Each
must be a positive integer. Leaving any value blank disables paid execution.

| Variable | Meaning |
| --- | --- |
| ASTRA_CAP_CENTS | Owner-approved ceiling in US cents per fresh workflow run |
| ASTRA_INPUT_CENTS_PER_MILLION | Upper bound in cents per million input tokens |
| ASTRA_OUTPUT_CENTS_PER_MILLION | Upper bound in cents per million output tokens |

Use contractual maxima including gateway markup, long contexts, reasoning
and any rounding. Count cached input at the full rate. Do not enable this
route if the provider charges unmodeled fees. The ceiling applies to Astra
inference. GitHub Actions compute and unrelated account traffic are separate.

Confirm the gateway supports a free, authoritative POST /responses/input_tokens
for the exact model, tools and input, enforces max_output_tokens including
reasoning, and returns final usage in the Responses stream. No local estimate
or unmetered fallback is allowed. A missing count stops before generation.
Use a provider-side hard cap for independent protection against billing errors,
provider retries or a compromised runner. This broker shares the runner with
full-access project tools. It cannot isolate hostile code or guarantee the
provider's invoice. Only execute trusted branches.

The broker snapshots station limits before the line starts. The effective
token ceiling is the lower of the filed limit and 4,000,000 raw tokens.
Each station gets its filed fraction of the dollar ceiling, rounded down to
millionths of a cent. Unspent capacity stays in that station. Calls serialize
across sessions. Every call reserves the full input cost plus the smaller of
the requested output limit (default 16,384) and remaining funded capacity.
A timeout or malformed response leaves the reservation outstanding and
blocks further calls. Retries within a station share its partition. GitHub
reruns are refused because they would restart with an empty ledger. Each
new branch execution has a separate budget.

The workflow uploads astra-budget.json as an artifact on normal exit or
failure. It contains no prompt or response text. The issue report includes
the conservative exposure in dollars, including unsettled calls. The ledger
is local until upload. A destroyed runner can lose it. Reconcile with the
provider before starting another execution after an interrupted run.

Run offline tests with `python3 tests/astra_budget_test.py`. The local HTTP
fixture checks the wrapper, session credentials and ANVIL usage file.
