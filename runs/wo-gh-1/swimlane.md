# Swimlane

Routing: 4 reviewers (reduced panel, 2 routed out)

**Exit status**: checks_stopped (Interaction preflight: builder attempts exhausted)

**Cost**: $4.8800 (9 of 9 steps measured)

| Station | Status | Duration ms | Artifacts | Cost |
|---|---|---|---|---|
| intake | executed | 19317.733 | runs/wo-gh-1/intake.output.md | 0.08 |
| spec-writer | executed | 48945.412 | runs/wo-gh-1/spec-writer.output.md, runs/wo-gh-1/craft.json | 0.2 |
| test-writer | executed | 65631.335 | runs/wo-gh-1/test-writer.output.md | 0.4 |
| builder | executed | 51229.821 | runs/wo-gh-1/builder.output.md, runs/wo-gh-1/journey-f977b9acaa554bbfb6c1348f8e21d75e/trace.json, runs/wo-gh-1/journey-f977b9acaa554bbfb6c1348f8e21d75e/overview.png, runs/wo-gh-1/journey-f977b9acaa554bbfb6c1348f8e21d75e/390x844-changed-pair.png, runs/wo-gh-1/journey-f977b9acaa554bbfb6c1348f8e21d75e/390x844-failure-pair.png, runs/wo-gh-1/journey-f977b9acaa554bbfb6c1348f8e21d75e/390x844-recovery-pair.png, runs/wo-gh-1/journey-f977b9acaa554bbfb6c1348f8e21d75e/390x844-complete-pair.png, runs/wo-gh-1/journey-f977b9acaa554bbfb6c1348f8e21d75e/1280x800-changed-pair.png, runs/wo-gh-1/journey-f977b9acaa554bbfb6c1348f8e21d75e/1280x800-failure-pair.png, runs/wo-gh-1/journey-f977b9acaa554bbfb6c1348f8e21d75e/1280x800-recovery-pair.png, runs/wo-gh-1/journey-f977b9acaa554bbfb6c1348f8e21d75e/1280x800-complete-pair.png, runs/wo-gh-1/journey-f977b9acaa554bbfb6c1348f8e21d75e/anchor-0-390x844-changed.png, runs/wo-gh-1/journey-f977b9acaa554bbfb6c1348f8e21d75e/anchor-0-1280x800-changed.png | 1.69 |
| builder | executed | 61388.46 | runs/wo-gh-1/builder.output.md, runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/trace.json, runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/overview.png, runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/390x844-changed-pair.png, runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/390x844-failure-pair.png, runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/390x844-recovery-pair.png, runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/390x844-complete-pair.png, runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/1280x800-changed-pair.png, runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/1280x800-failure-pair.png, runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/1280x800-recovery-pair.png, runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/1280x800-complete-pair.png, runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/anchor-0-390x844-changed.png, runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/before-390x844-changed.png, runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/anchor-0-1280x800-changed.png, runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/before-1280x800-changed.png | 1.69 |
| checks-gate | passed | 8650.964 | runs/wo-gh-1/checks-gate.pre-review.output.md | null |
| reviewer-spec | executed | 12692.723 | runs/wo-gh-1/reviewer-spec.output.md | 0.16 |
| reviewer-security | routed_out | 0.465 | runs/wo-gh-1/reviewer-security.packet.md | null |
| reviewer-tests | failed | 39789.0 | runs/wo-gh-1/reviewer-tests.packet.md | 0.2 |
| reviewer-architecture | routed_out | 0.552 | runs/wo-gh-1/reviewer-architecture.packet.md | null |
| reviewer-design | failed | 690.738 | runs/wo-gh-1/reviewer-design.packet.md | 0.23 |
| reviewer-ux | failed | 286.509 | runs/wo-gh-1/reviewer-ux.packet.md | 0.23 |
| approver | completed | 0.085 | runs/wo-gh-1/report.json | null |
| approver | loopback | 0.0 | - | null |
| interaction-gate | failed | 0 | - | null |
| triage-human | not_run | 0 | - | null |
| deployer | not_run | 0 | - | null |
| observer | not_run | 0 | - | null |

## Decision

- Approver: The run ended (checks_stopped) before the approver step, so no reviews were aggregated into a verdict.
- Human gate: No approver verdict was produced by this pipeline and no risk hints matched (scanned: auth, payments, data-deletion, production-deploy, secrets, publishing), so no human is required.
