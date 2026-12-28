# Run Report

Delivery evidence: unverified
Work Order: wo-gh-1
Title: [Umbral] The brief through the full ANVIL line on Astra
Kind: feature
Status: new

## Intake Outcome

Outcome: accepted

Risk: low

Surfaces: ui

## Routing

**Decision**: Low risk; UI surface keeps reviewer-design and reviewer-ux

**Selected reviewers** (4):
- reviewer-spec (model: review-cheap)
- reviewer-tests (model: review-cheap)
- reviewer-design (model: review-balanced)
- reviewer-ux (model: review-balanced)

**Routed out** (2):
- reviewer-security: Routed out by low risk rule with surface exceptions
- reviewer-architecture: Routed out by low risk rule with surface exceptions

## Verdict

Verdict: changes_requested

Expected reviewers were not counted: reviewer-spec (failed: review artifact reviewer-spec.review.json missing), reviewer-tests (failed: review artifact reviewer-tests.review.json missing), reviewer-ux (failed: review artifact reviewer-ux.review.json missing). Reviewer reviewer-design requested changes. (Counted 1 reviews, expected 4.)

## Steps

- intake: executed
- spec-writer: executed
- test-writer: executed
- builder: executed
- checks-gate: failed
- loopback: loopback
- builder: executed
- checks-gate: failed
- loopback: loopback
- builder: executed
- checks-gate: passed
- reviewer-spec: failed
- reviewer-security: routed_out
- reviewer-tests: failed
- reviewer-architecture: routed_out
- reviewer-design: executed
- reviewer-ux: failed
- approver: completed
- triage-human: completed
- deployer: packet_ready
- observer: executed

