# Checks Gate: pre-review
Basis: builder_delta
Attempt: 2

# Check Commands
## Command 1: npm --prefix tools/checks ci
Exit code: 0
Output:
```

added 2 packages, and audited 3 packages in 609ms

found 0 vulnerabilities

```

## Command 2: node tools/checks/umbral_check.mjs
Exit code: 1
Output:
```
C1: FAIL window.__umbral missing
S6: FAIL no telemetry
C5: FAIL no telemetry
C2: FAIL sampled=undefined coloured=undefined maxSpread=undefined no canvas
C3: FAIL playerX undefined -> undefined
C4: FAIL playerY baseline=undefined maxDeviation=0.0
6 CHECK(S) FAILED: C1, S6, C5, C2, C3, C4

```

## Artifact validation

- builder report: runs/wo-gh-1/builder.output.md
- observed: present
- report source: station
- required literals declared: 1
- literal basis: builder delta, 0 files, 0 searched, 0 skipped
  - MISSING: window.__umbral
- result: fail
- finding: Required literal not found in full in the builder delta: window.__umbral (searched 0 of 0 delta files, 0 skipped)
