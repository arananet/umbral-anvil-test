# Decision 0001 (this repo only): Astra exception for the Umbral comparison

Date: 2026-12-25. Decided by the owner, Eduardo Arana.

## Decision

In this disposable repository only, ANVIL station models run on
openai/gpt-6.3-astra, reached through the owner's Cloudflare AI Gateway
unified endpoint (Unified Billing), the same route smoke verified for
the arena experiment on 2026-12-23.

## Why

The experiment compares production routes for one brief: a direct
single pass by GPT-6.3 Astra, a hand built proof, and the ANVIL line.
Holding the model constant isolates the variable under test, which is
the factory loop itself. The owner ordered the comparison directly:
run the same brief through ANVIL with Astra and compare side by side.

## Scope fence

- This exception applies only to umbral-anvil-test and only to the
  work orders that name it.
- The factory (arananet/anvil-factory) and its decision 0012
  (Anthropic-only station routing) are not changed by this record.
- No other project inherits this exception.
