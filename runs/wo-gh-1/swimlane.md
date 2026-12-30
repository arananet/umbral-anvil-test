# Swimlane

Routing: 4 reviewers (reduced panel, 2 routed out)

**Exit status**: budget_exceeded (packet limit before station builder: Packet for builder exceeds budget after all trim rules: 54562 tokens > 48000 budget)

**Cost**: $2.3700 (4 of 4 steps measured)

| Station | Status | Duration ms | Artifacts | Cost |
|---|---|---|---|---|
| intake | executed | 18221.456 | runs/wo-gh-1/intake.output.md | 0.08 |
| spec-writer | executed | 55070.73 | runs/wo-gh-1/spec-writer.output.md, runs/wo-gh-1/craft.json | 0.2 |
| test-writer | executed | 56967.182 | runs/wo-gh-1/test-writer.output.md | 0.4 |
| builder | executed | 85560.479 | runs/wo-gh-1/builder.output.md, runs/wo-gh-1/journey-afebde79a0b04b93aadbc4901bd6c0ff/trace.json, runs/wo-gh-1/journey-afebde79a0b04b93aadbc4901bd6c0ff/overview.png, runs/wo-gh-1/journey-afebde79a0b04b93aadbc4901bd6c0ff/390x844-changed-pair.png, runs/wo-gh-1/journey-afebde79a0b04b93aadbc4901bd6c0ff/390x844-failure-pair.png, runs/wo-gh-1/journey-afebde79a0b04b93aadbc4901bd6c0ff/390x844-recovery-pair.png, runs/wo-gh-1/journey-afebde79a0b04b93aadbc4901bd6c0ff/390x844-complete-pair.png, runs/wo-gh-1/journey-afebde79a0b04b93aadbc4901bd6c0ff/1280x800-changed-pair.png, runs/wo-gh-1/journey-afebde79a0b04b93aadbc4901bd6c0ff/1280x800-failure-pair.png, runs/wo-gh-1/journey-afebde79a0b04b93aadbc4901bd6c0ff/1280x800-recovery-pair.png, runs/wo-gh-1/journey-afebde79a0b04b93aadbc4901bd6c0ff/1280x800-complete-pair.png, runs/wo-gh-1/journey-afebde79a0b04b93aadbc4901bd6c0ff/anchor-0-390x844-changed.png, runs/wo-gh-1/journey-afebde79a0b04b93aadbc4901bd6c0ff/anchor-0-1280x800-changed.png | 1.69 |
| builder | budget_exceeded | 0 | - | null |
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
