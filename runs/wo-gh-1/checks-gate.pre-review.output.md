# Checks Gate: pre-review
Basis: builder_delta
Attempt: 2

# Check Commands
## Command 1: npm --prefix tools/checks ci
Exit code: 0
Output:
```

added 2 packages, and audited 3 packages in 439ms

found 0 vulnerabilities

```

## Command 2: node tools/checks/umbral_check.mjs
Exit code: 0
Output:
```
C1: PASS telemetry present, consoleErrors=0, pageErrors=0
S6: PASS goalTotal=5, goalCollected=0
C5: PASS layers=4
C2: PASS sampled=1730 coloured=0 maxSpread=0 
C3: PASS playerX 0 -> 364.16749999999917
C4: PASS playerY baseline=562 maxDeviation=100.1
ALL CHECKS PASS

```

## Artifact validation

- builder report: runs/wo-gh-1/builder.output.md
- observed: present
- report source: station
- required literals declared: 1
- literal basis: builder delta, 1 files, 1 searched, 0 skipped
  - present: window.__umbral (found in: index.html)
- result: pass
