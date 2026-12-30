# Swimlane

Routing: 4 reviewers (reduced panel, 2 routed out)

**Exit status**: checks_stopped (Independent outcome checks did not pass)

**Cost**: $4.0600 (5 of 5 steps measured)

| Station | Status | Duration ms | Artifacts | Cost |
|---|---|---|---|---|
| intake | executed | 14103.505 | runs/wo-gh-1/intake.output.md | 0.08 |
| spec-writer | executed | 44552.906 | runs/wo-gh-1/spec-writer.output.md, runs/wo-gh-1/craft.json | 0.2 |
| test-writer | executed | 63260.067 | runs/wo-gh-1/test-writer.output.md | 0.4 |
| builder | executed | 38812.242 | runs/wo-gh-1/builder.output.md, runs/wo-gh-1/journey-914eaa68154a4f3e910b4c1da115b4bf/trace.json, runs/wo-gh-1/journey-914eaa68154a4f3e910b4c1da115b4bf/overview.png, runs/wo-gh-1/journey-914eaa68154a4f3e910b4c1da115b4bf/390x844-changed-pair.png, runs/wo-gh-1/journey-914eaa68154a4f3e910b4c1da115b4bf/390x844-failure-pair.png, runs/wo-gh-1/journey-914eaa68154a4f3e910b4c1da115b4bf/390x844-recovery-pair.png, runs/wo-gh-1/journey-914eaa68154a4f3e910b4c1da115b4bf/390x844-complete-pair.png, runs/wo-gh-1/journey-914eaa68154a4f3e910b4c1da115b4bf/1280x800-changed-pair.png, runs/wo-gh-1/journey-914eaa68154a4f3e910b4c1da115b4bf/1280x800-failure-pair.png, runs/wo-gh-1/journey-914eaa68154a4f3e910b4c1da115b4bf/1280x800-recovery-pair.png, runs/wo-gh-1/journey-914eaa68154a4f3e910b4c1da115b4bf/1280x800-complete-pair.png, runs/wo-gh-1/journey-914eaa68154a4f3e910b4c1da115b4bf/anchor-0-390x844-changed.png, runs/wo-gh-1/journey-914eaa68154a4f3e910b4c1da115b4bf/anchor-0-1280x800-changed.png | 1.69 |
| builder | executed | 80072.839 | runs/wo-gh-1/builder.output.md, runs/wo-gh-1/journey-32fb2e9ca0d64ff88b780034a784cc39/trace.json, runs/wo-gh-1/journey-32fb2e9ca0d64ff88b780034a784cc39/overview.png, runs/wo-gh-1/journey-32fb2e9ca0d64ff88b780034a784cc39/390x844-changed-pair.png, runs/wo-gh-1/journey-32fb2e9ca0d64ff88b780034a784cc39/390x844-failure-pair.png, runs/wo-gh-1/journey-32fb2e9ca0d64ff88b780034a784cc39/390x844-recovery-pair.png, runs/wo-gh-1/journey-32fb2e9ca0d64ff88b780034a784cc39/390x844-complete-pair.png, runs/wo-gh-1/journey-32fb2e9ca0d64ff88b780034a784cc39/1280x800-changed-pair.png, runs/wo-gh-1/journey-32fb2e9ca0d64ff88b780034a784cc39/1280x800-failure-pair.png, runs/wo-gh-1/journey-32fb2e9ca0d64ff88b780034a784cc39/1280x800-recovery-pair.png, runs/wo-gh-1/journey-32fb2e9ca0d64ff88b780034a784cc39/1280x800-complete-pair.png, runs/wo-gh-1/journey-32fb2e9ca0d64ff88b780034a784cc39/anchor-0-390x844-changed.png, runs/wo-gh-1/journey-32fb2e9ca0d64ff88b780034a784cc39/before-390x844-changed.png, runs/wo-gh-1/journey-32fb2e9ca0d64ff88b780034a784cc39/anchor-0-1280x800-changed.png, runs/wo-gh-1/journey-32fb2e9ca0d64ff88b780034a784cc39/before-1280x800-changed.png | 1.69 |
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
