# Swimlane

Routing: 4 reviewers (reduced panel, 2 routed out)

**Exit status**: checks_stopped (Interaction preflight: missing fresh test-writer scenario tests/wo-gh-1.journey.json)

**Cost**: $0.6800 (3 of 3 steps measured)

| Station | Status | Duration ms | Artifacts | Cost |
|---|---|---|---|---|
| intake | executed | 16433.047 | runs/wo-gh-1/intake.output.md | 0.08 |
| spec-writer | executed | 77545.574 | runs/wo-gh-1/spec-writer.output.md, runs/wo-gh-1/craft.json | 0.2 |
| test-writer | failed | 36107.399 | runs/wo-gh-1/test-writer.packet.md | 0.4 |
| interaction-gate | failed | 0 | - | null |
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

- Approver: The run ended (checks_stopped) before the approver step, so no reviews were aggregated into a verdict.
- Human gate: No approver verdict was produced by this pipeline and no risk hints matched (scanned: auth, payments, data-deletion, production-deploy, secrets, publishing), so no human is required.
