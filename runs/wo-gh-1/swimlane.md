# Swimlane

Routing: 6 reviewers (full panel)

**Exit status**: checks_stopped (Interaction replay failed: configuration validation failed: 390x844: failure: Locator.wait_for: Timeout 5000ms exceeded.
Call log:
  - waiting for locator("#fall-message") to be visible
    13 × locator resolved to hidden <span hidden="" id="fall-message">Has caído al agua</span>

Diagnosis: telemetry at the failure {"started": true, "playerX": 438, "playerY": 0, "screenX": 126.75, "screenY": 637.22, "layers": 4, "goalTotal": 5, "goalCollected": 1, "consoleErrors": 0}; average frame 27 ms)

**Cost**: $6.2800 (10 of 10 steps measured)

| Station | Status | Duration ms | Artifacts | Cost |
|---|---|---|---|---|
| intake | executed | 5272.259 | runs/wo-gh-1/intake.output.md | 0.08 |
| spec-writer | executed | 53459.843 | runs/wo-gh-1/spec-writer.output.md, runs/wo-gh-1/craft.json | 0.2 |
| test-writer | executed | 58964.241 | runs/wo-gh-1/test-writer.output.md | 0.4 |
| builder | executed | 161645.394 | runs/wo-gh-1/builder.output.md | 0.8 |
| builder | executed | 66894.216 | runs/wo-gh-1/builder.output.md | 0.8 |
| builder | executed | 41683.722 | runs/wo-gh-1/builder.output.md | 0.8 |
| builder | executed | 56312.862 | runs/wo-gh-1/builder.output.md | 0.8 |
| builder | executed | 56546.164 | runs/wo-gh-1/builder.output.md | 0.8 |
| builder | executed | 53960.14 | runs/wo-gh-1/builder.output.md | 0.8 |
| builder | executed | 56922.571 | runs/wo-gh-1/builder.output.md | 0.8 |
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
