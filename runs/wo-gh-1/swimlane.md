# Swimlane

Routing: 4 reviewers (reduced panel, 2 routed out)

**Exit status**: completed (run completed with verdict changes_requested)

**Cost**: No measured steps (8 executed steps)

| Station | Status | Duration ms | Artifacts | Cost |
|---|---|---|---|---|
| intake | executed | 5125.986 | runs/wo-gh-1/intake.output.md | null |
| spec-writer | executed | 14360.536 | runs/wo-gh-1/spec-writer.output.md | null |
| test-writer | executed | 50904.937 | runs/wo-gh-1/test-writer.output.md | null |
| builder | executed | 34263.06 | runs/wo-gh-1/builder.output.md | null |
| checks-gate | failed | 8586.072 | runs/wo-gh-1/checks-gate.pre-review.output.md | null |
| loopback | loopback | 0.0 | - | null |
| builder | executed | 51868.1 | runs/wo-gh-1/builder.output.md | null |
| checks-gate | failed | 8468.625 | runs/wo-gh-1/checks-gate.pre-review.output.md | null |
| loopback | loopback | 0.0 | - | null |
| builder | executed | 185151.015 | runs/wo-gh-1/builder.output.md | null |
| checks-gate | passed | 10050.329 | runs/wo-gh-1/checks-gate.pre-review.output.md | null |
| reviewer-spec | failed | 20460.71 | runs/wo-gh-1/reviewer-spec.output.md | null |
| reviewer-security | routed_out | 0.611 | runs/wo-gh-1/reviewer-security.packet.md | null |
| reviewer-tests | failed | 40003.634 | runs/wo-gh-1/reviewer-tests.output.md | null |
| reviewer-architecture | routed_out | 1.091 | runs/wo-gh-1/reviewer-architecture.packet.md | null |
| reviewer-design | executed | 9768.736 | runs/wo-gh-1/reviewer-design.output.md | null |
| reviewer-ux | failed | 18188.038 | runs/wo-gh-1/reviewer-ux.output.md | null |
| approver | completed | 0.063 | runs/wo-gh-1/report.json | null |
| triage-human | completed | 0.014 | - | null |
| deployer | packet_ready | 0.824 | runs/wo-gh-1/deployer.packet.md | null |
| observer | executed | 26676.896 | runs/wo-gh-1/observer.output.md | null |

## Decision

- Approver: Expected reviewers were not counted: reviewer-spec (failed: review artifact reviewer-spec.review.json missing), reviewer-tests (failed: review artifact reviewer-tests.review.json missing), reviewer-ux (failed: review artifact reviewer-ux.review.json missing). Reviewer reviewer-design requested changes. (Counted 1 reviews, expected 4.)
- Human gate: Verdict is changes_requested, not approved, so a human is required.
