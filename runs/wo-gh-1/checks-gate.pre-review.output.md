# Checks Gate: pre-review
Basis: builder_delta
Attempt: 6

# Check Commands
## Command 1: npm --prefix tools/checks ci
Exit code: 0
Output:
```

added 2 packages, and audited 3 packages in 329ms

found 0 vulnerabilities

```

## Command 2: node tools/checks/umbral_check.mjs
Exit code: 0
Output:
```
C1: PASS telemetry present, consoleErrors=0, pageErrors=0
S6: PASS goalTotal=5, goalCollected=0
C5: PASS layers=5
C6: PASS lang=es
C2: PASS sampled=1730 meanSpread=9.5 saturated=0 blueGreen=626/690 
C3: PASS playerX 0 -> 166
C4: PASS playerY baseline=616 maxDeviation=91.4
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
