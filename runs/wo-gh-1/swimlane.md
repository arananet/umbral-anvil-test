# Swimlane

Routing: 4 reviewers (reduced panel, 2 routed out)

**Exit status**: checks_stopped (No successful build to replay)

**Cost**: $4.0600 (5 of 5 steps measured)

| Station | Status | Duration ms | Artifacts | Cost |
|---|---|---|---|---|
| intake | executed | 11547.728 | runs/wo-gh-1/intake.output.md | 0.08 |
| spec-writer | executed | 52538.422 | runs/wo-gh-1/spec-writer.output.md, runs/wo-gh-1/craft.json | 0.2 |
| test-writer | executed | 51604.627 | runs/wo-gh-1/test-writer.output.md | 0.4 |
| builder | executed | 60060.598 | runs/wo-gh-1/builder.output.md, runs/wo-gh-1/journey-b7078c1d653740f8b57c6186b3b2de87/trace.json, runs/wo-gh-1/journey-b7078c1d653740f8b57c6186b3b2de87/overview.png, runs/wo-gh-1/journey-b7078c1d653740f8b57c6186b3b2de87/390x844-changed-pair.png, runs/wo-gh-1/journey-b7078c1d653740f8b57c6186b3b2de87/390x844-failure-pair.png, runs/wo-gh-1/journey-b7078c1d653740f8b57c6186b3b2de87/390x844-recovery-pair.png, runs/wo-gh-1/journey-b7078c1d653740f8b57c6186b3b2de87/390x844-complete-pair.png, runs/wo-gh-1/journey-b7078c1d653740f8b57c6186b3b2de87/1280x800-changed-pair.png, runs/wo-gh-1/journey-b7078c1d653740f8b57c6186b3b2de87/1280x800-failure-pair.png, runs/wo-gh-1/journey-b7078c1d653740f8b57c6186b3b2de87/1280x800-recovery-pair.png, runs/wo-gh-1/journey-b7078c1d653740f8b57c6186b3b2de87/1280x800-complete-pair.png, runs/wo-gh-1/journey-b7078c1d653740f8b57c6186b3b2de87/anchor-0-390x844-changed.png, runs/wo-gh-1/journey-b7078c1d653740f8b57c6186b3b2de87/anchor-0-1280x800-changed.png | 1.69 |
| builder | failed | 396.044 | runs/wo-gh-1/builder.packet.md | 1.69 |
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
