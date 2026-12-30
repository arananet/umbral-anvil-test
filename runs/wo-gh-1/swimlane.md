# Swimlane

Routing: 4 reviewers (reduced panel, 2 routed out)

**Exit status**: checks_stopped (Interaction replay failed: configuration validation failed: 390x844: entry unstable or page error: ["Unexpected identifier 'j'"])

**Cost**: $2.3700 (4 of 4 steps measured)

| Station | Status | Duration ms | Artifacts | Cost |
|---|---|---|---|---|
| intake | executed | 12033.137 | runs/wo-gh-1/intake.output.md | 0.08 |
| spec-writer | executed | 46584.105 | runs/wo-gh-1/spec-writer.output.md, runs/wo-gh-1/craft.json | 0.2 |
| test-writer | executed | 48139.595 | runs/wo-gh-1/test-writer.output.md | 0.4 |
| builder | executed | 46151.437 | runs/wo-gh-1/builder.output.md | 1.69 |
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
