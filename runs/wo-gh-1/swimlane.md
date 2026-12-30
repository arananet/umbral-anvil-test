# Swimlane

**Exit status**: budget_exceeded (station intake partition exhausted: 1 earlier call(s) unmeasured and require_usage is set, so it counts as exhausted until measured (partition 50000) (efficiency.station_budgets intake 50000); its repair dispatch was refused with zero model calls)

**Cost**: $0.2500 (1 of 1 steps measured)

| Station | Status | Duration ms | Artifacts | Cost |
|---|---|---|---|---|
| intake | contract_rejected | 15008.766 | - | 0.25 |
| intake | budget_exceeded | 0 | - | null |
| spec-writer | not_run | 0 | - | null |
| test-writer | not_run | 0 | - | null |
| builder | not_run | 0 | - | null |
| checks-gate | not_run | 0 | - | null |
| reviewer-spec | not_run | 0 | - | null |
| reviewer-security | not_run | 0 | - | null |
| reviewer-tests | not_run | 0 | - | null |
| reviewer-architecture | not_run | 0 | - | null |
| reviewer-design | not_run | 0 | - | null |
| reviewer-ux | not_run | 0 | - | null |
| approver | not_run | 0 | - | null |
| triage-human | not_run | 0 | - | null |
| deployer | not_run | 0 | - | null |
| observer | not_run | 0 | - | null |

## Decision

- Approver: The run ended (budget_exceeded) before the approver step, so no reviews were aggregated into a verdict.
- Human gate: No approver verdict was produced by this pipeline and no risk hints matched (scanned: auth, payments, data-deletion, production-deploy, secrets, publishing), so no human is required.
