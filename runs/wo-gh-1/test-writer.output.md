Added six Playwright browser tests in `tests/umbral.test.mjs`.

- S1 — Clean load
- S2 — Monochrome frame
- S3 — The figure walks
- S4 — The figure jumps and returns
- S5 — Parallax depth
- S6 — An objective exists

Baseline: 6 existing gate checks. Added 6 tests, edited none. All scenarios covered.

All six new tests failed as expected because `index.html` returns HTTP 404. Dependency installation passed.

Project check result:
`6 CHECK(S) FAILED: C1, S6, C5, C2, C3, C4`

OpenSpec verification remains blocked by unresolved configuration placeholders. The frozen spec was unchanged. No approval granted.

{"model": "gpt-6.3-astra", "runtime": "codex"}
