# Run Report

Independent outcome checks: not passed (0/8 builder attempts)
USD dispatch charges this run: $0.68
Quality: not_measured (No independent grader compared the product with a reference in this run. The reviewers read it, which does not prove how it looks or feels)
Delivery evidence: unverified
Work Order: wo-gh-1
Title: [Umbral] The brief through the full ANVIL line on Astra
Kind: feature
Status: new

Reviews completed 0/6. Corrections 0/0 dispatches. Recovered 0/0.
## Intake Outcome

Outcome: rescoped

This work order was rescoped at intake.

### Rescoped Description

```
Implement one original canvas route screen with Spanish controls, visible crane progress, fall recovery, route completion and live window.__umbral telemetry. Use vanilla JavaScript in root index.html with no external dependencies or runtime network access. Stop at the human approval gate.
```

### Rescope Reasons

- The requested full game spans multiple features rather than one UI feature\.
- Exact recreation of the finished game requires supplied source material; the referenced images are not attached\.
- The rescope isolates one independently testable feature for controlled comparison\.

Risk: medium

Surfaces: ui, content

## Routing

**Decision**: Medium risk: full panel at policy models

**Selected reviewers** (6):
- reviewer-spec (model: review-balanced)
- reviewer-security (model: review-strong)
- reviewer-tests (model: review-balanced)
- reviewer-architecture (model: review-balanced)
- reviewer-design (model: review-balanced)
- reviewer-ux (model: review-balanced)

## Verdict

Verdict: gate_failed

The run ended (checks_stopped) before the approver step, so no reviews were aggregated into a verdict.

## Steps

- intake: executed
- spec-writer: failed
- test-writer: failed
- interaction-gate: failed
- builder: not_run
- checks-gate: not_run
- reviewer-spec: not_run
- reviewer-security: not_run
- reviewer-tests: not_run
- reviewer-architecture: not_run
- reviewer-design: not_run
- reviewer-ux: not_run
- approver: not_run
- triage-human: not_run
- deployer: not_run
- observer: not_run

