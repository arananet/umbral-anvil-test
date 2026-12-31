# Swimlane

Routing: 4 reviewers (reduced panel, 2 routed out)

**Exit status**: checks_stopped (No successful build to replay)

**Cost**: $9.1300 (8 of 8 steps measured)

| Station | Status | Duration ms | Artifacts | Cost |
|---|---|---|---|---|
| intake | executed | 13029.749 | runs/wo-gh-1/intake.output.md | 0.08 |
| spec-writer | executed | 49787.424 | runs/wo-gh-1/spec-writer.output.md, runs/wo-gh-1/craft.json | 0.2 |
| test-writer | executed | 53355.79 | runs/wo-gh-1/test-writer.output.md | 0.4 |
| builder | executed | 38443.056 | runs/wo-gh-1/builder.output.md, runs/wo-gh-1/journey-2b809d52c62f48e28931d164b365021e/trace.json, runs/wo-gh-1/journey-2b809d52c62f48e28931d164b365021e/overview.png, runs/wo-gh-1/journey-2b809d52c62f48e28931d164b365021e/390x844-changed-pair.png, runs/wo-gh-1/journey-2b809d52c62f48e28931d164b365021e/390x844-failure-pair.png, runs/wo-gh-1/journey-2b809d52c62f48e28931d164b365021e/390x844-recovery-pair.png, runs/wo-gh-1/journey-2b809d52c62f48e28931d164b365021e/390x844-complete-pair.png, runs/wo-gh-1/journey-2b809d52c62f48e28931d164b365021e/1280x800-changed-pair.png, runs/wo-gh-1/journey-2b809d52c62f48e28931d164b365021e/1280x800-failure-pair.png, runs/wo-gh-1/journey-2b809d52c62f48e28931d164b365021e/1280x800-recovery-pair.png, runs/wo-gh-1/journey-2b809d52c62f48e28931d164b365021e/1280x800-complete-pair.png, runs/wo-gh-1/journey-2b809d52c62f48e28931d164b365021e/anchor-0-390x844-changed.png, runs/wo-gh-1/journey-2b809d52c62f48e28931d164b365021e/anchor-0-1280x800-changed.png | 1.69 |
| builder | executed | 65599.81 | runs/wo-gh-1/builder.output.md | 1.69 |
| builder | executed | 65268.582 | runs/wo-gh-1/builder.output.md, runs/wo-gh-1/journey-9394674c51ec48abb2a0f7a9de3fe585/trace.json, runs/wo-gh-1/journey-9394674c51ec48abb2a0f7a9de3fe585/overview.png, runs/wo-gh-1/journey-9394674c51ec48abb2a0f7a9de3fe585/390x844-changed-pair.png, runs/wo-gh-1/journey-9394674c51ec48abb2a0f7a9de3fe585/390x844-failure-pair.png, runs/wo-gh-1/journey-9394674c51ec48abb2a0f7a9de3fe585/390x844-recovery-pair.png, runs/wo-gh-1/journey-9394674c51ec48abb2a0f7a9de3fe585/390x844-complete-pair.png, runs/wo-gh-1/journey-9394674c51ec48abb2a0f7a9de3fe585/1280x800-changed-pair.png, runs/wo-gh-1/journey-9394674c51ec48abb2a0f7a9de3fe585/1280x800-failure-pair.png, runs/wo-gh-1/journey-9394674c51ec48abb2a0f7a9de3fe585/1280x800-recovery-pair.png, runs/wo-gh-1/journey-9394674c51ec48abb2a0f7a9de3fe585/1280x800-complete-pair.png, runs/wo-gh-1/journey-9394674c51ec48abb2a0f7a9de3fe585/anchor-0-390x844-changed.png, runs/wo-gh-1/journey-9394674c51ec48abb2a0f7a9de3fe585/before-390x844-changed.png, runs/wo-gh-1/journey-9394674c51ec48abb2a0f7a9de3fe585/anchor-0-1280x800-changed.png, runs/wo-gh-1/journey-9394674c51ec48abb2a0f7a9de3fe585/before-1280x800-changed.png | 1.69 |
| builder | executed | 91450.35 | runs/wo-gh-1/builder.output.md | 1.69 |
| builder | failed | 51806.415 | runs/wo-gh-1/builder.packet.md | 1.69 |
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
