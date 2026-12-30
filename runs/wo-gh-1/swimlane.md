# Swimlane

Routing: 4 reviewers (reduced panel, 2 routed out)

**Exit status**: error (Executor failed: command executor exited 1: Traceback (most recent call last):
  File "/home/runner/work/_temp/operator-ekr68zl_/launcher", line 511, in <module>
    main()
  File "/home/runner/work/_temp/operator-ekr68zl_/launcher", line 489, in main
    raise ValueError("Incomplete station")
ValueError: Incomplete station)

**Cost**: $1.4800 (5 of 5 steps measured)

| Station | Status | Duration ms | Artifacts | Cost |
|---|---|---|---|---|
| intake | executed | 16583.606 | runs/wo-gh-1/intake.output.md | 0.08 |
| spec-writer | executed | 74931.998 | runs/wo-gh-1/spec-writer.output.md, runs/wo-gh-1/craft.json | 0.2 |
| test-writer | contract_rejected | 65494.431 | - | 0.4 |
| test-writer | contract_rejected | 70159.943 | - | 0.4 |
| test-writer | failed | 21420.521 | runs/wo-gh-1/test-writer.packet.md | 0.4 |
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

- Approver: The run ended (error) before the approver step, so no reviews were aggregated into a verdict.
- Human gate: No approver verdict was produced by this pipeline and no risk hints matched (scanned: auth, payments, data-deletion, production-deploy, secrets, publishing), so no human is required.
