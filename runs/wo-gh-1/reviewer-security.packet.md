# Task packet: reviewer-security

## Station prompt

# Reviewer Security

## Role
Check the change for security risks and unsafe defaults.

## Inputs
- code change

## Outputs
- review

## Rules
- Work only from the inputs listed above and the work order in the packet.
- Produce the output as a file in the repo, not as chat text.
- If the inputs are not enough, say what is missing instead of guessing.
- Never approve your own work. Approval belongs to a different station.
- Keep the change small and mapped to a spec scenario where one applies.

## Output Format

Return a JSON object with this structure:

{
  "station": "reviewer-security",
  "verdict": "pass | fail | changes_requested",
  "findings": [
    "Specific finding with reference to design system rule or quality bar",
    "Another finding if applicable"
  ]
}

The station field must equal "reviewer-security", the verdict must be one of pass, fail, or changes_requested, and findings must be a list of strings.

Fill the optional field owner_ruling, a string with the question and the options you see, only when a finding cannot be resolved by the builder inside the order's guardrails (a requirement contradicts a protected path or an existing protected test, two requirements conflict, or the fix needs an authorization the order does not give); a finding the builder can fix is never an owner ruling, and the verdict stays pass, fail or changes_requested.

Return one review JSON object without duplicate fields. station must equal reviewer-security. verdict (least to most severe): {"pass": "acceptable", "changes_requested": "needs revision", "fail": "blocking defect"}. findings is an array of nonblank strings. If split, include both quality and compliance objects, each with verdict and findings. Only split reviews may omit top-level findings. Overall verdict cannot be more favorable than either section. Use real observations, never copy example judgments.
Valid skeleton: {"station":"reviewer-security","verdict":"pass","findings":[]}

## Executable acceptance criteria
Reference: Umbral forest, 390 × 844
Examples (stdin and expected stdout): [{"expected": "playable\n", "input": "start"}]
The brief and the reference disagree on the traits below. The reference rules on each of them. Build and judge against that side, and do not report the other side as a defect: [{"trait": "composition", "reference": "The visible crane counter reads 1 / 5 in an active traversal scene.", "brief": "The initial objective count must be 0 / 5 and play must begin from a start state."}]

## Consumption discipline

Read the spec and the relevant upstream artifacts first. Search before opening files; read only the relevant ranges. Bound command output and summarize long test logs with failures and a path to the full log. Run focused checks while editing and the required project checks at handoff. Reuse valid upstream work. Keep the final handoff concise, with changed files, evidence and unresolved issues. Preserve the required output contract.


## Owner ruling

Fill the optional review field owner_ruling (a string with the question and the options you see) only when a finding cannot be resolved by the builder inside this order's guardrails: a requirement contradicts a protected path or an existing protected test, two requirements conflict, or the fix needs an authorization the order does not give. A finding the builder can fix is never an owner ruling. Your verdict stays pass, fail or changes_requested.


## Craft skills

Curated craft guidance resolved for this station and this work order. Order of authority: the work order and its spec, then the project design system and decisions, then promoted practices, then these skills. Where a skill conflicts with any of those, the skill yields. Apply what fits the work in front of you; a skill is a bar to meet, not a checklist to recite.

### Skill: security-baseline

Assume every value that crosses a boundary is hostile until validated: request data, file contents, environment values from outside, model output, and anything read back from a place a user or another station could write.

**Input and output**
- Validate on the server side against an allow list of what is expected (type, length, range, format). Reject, do not repair.
- Never build a command, query, path or markup by joining strings with untrusted data. Use parameterized queries, argument lists instead of shell strings, and contextual output encoding.
- File paths from outside are resolved and checked to stay under the intended root. Reject parent references and absolute paths before use.
- Treat text produced by a model as untrusted input when it is parsed, executed or written to a path.
- On the web: encode on output, set a Content Security Policy where the stack allows, never put untrusted data into `innerHTML`, `eval` or inline handlers.

**Secrets**
- No secret, token or key in the tree, in a commit, in logs, in error messages or in a run artifact. Read secrets from the environment or the platform secret store at call time.
- Do not echo environment values or request headers into output. Redact before logging.

**Access**
- Check authorization on every request for the specific resource, on the server. Hiding a control in the interface is not access control.
- Default to deny. Grant the least privilege that works: narrow token scopes, read only where writing is not needed.
- State changing requests need protection against cross site request forgery where cookies authenticate; sessions and tokens expire.

**Dependencies and supply chain**
- Add a dependency only when the standard library or an existing one cannot do the job. Pin versions. Prefer widely used, maintained packages.
- Do not fetch and execute remote code at build or run time. Vendored third party material keeps its license and records its source and version.

**Failure and data**
- Fail closed: an error in a check means the check did not pass. Error responses do not leak stack traces, paths or internals.
- Collect and keep only the personal data the feature needs. Say where it is stored and for how long.
- Use the platform's vetted primitives for hashing, encryption and randomness. Never invent one.

**When reviewing**
- Trace each untrusted input in the change to every place it is used. A finding names the input, the sink and the consequence.
- Check what the change adds to the attack surface: new endpoints, new file writes, new permissions, new dependencies, new outbound calls.
- Missing validation, a secret in the tree, or a broadened permission is a finding even when the tests pass.

## Work order

- id: wo-gh-1
- kind: feature
- title: [Umbral] The brief through the full ANVIL line on Astra
- source: github-issue
- description: ## ANVIL work order (execute mode)

Pipeline: sdlc-default. Kind: feature. Surfaces: ui. Mode: execute.
This issue is a controlled comparison: one brief, three production
routes. The brief already produced a complete game in one direct pass
by GPT-6.3 Astra and a hand built proof by the operator. This run is
the third route: the full ANVIL line, same model at every station.
Read brain/project.md in this repository before anything else; it is
part of this presentation.

## Canonical spec

.openspec/specs/umbral/spec.md, SHA-256:
97894684674b03b6e2cadf7b546656e7ac404d1a6ff28dbf1a9aa232f704267c

The spec is frozen. If any part of it seems wrong, stop and record
the objection in the run report; do not edit the spec.

## The task

One static page, entry index.html at the repository root, no build
step, no runtime dependencies, no network resources at runtime.
Vanilla JavaScript on canvas. The game from the brief:

- The reference painting design/reference/umbral.jpg come to life. The
  image rules over any words: blue green ink over warm paper, a tall
  misty forest of thin trunks across the whole width, leaf canopy,
  mountains, plank walkway over water, a tiny caped figure, drifting
  leaves, paper grain.
- A complete small game: a start state, walking left and right,
  jumping, a sword with a use on the route, platforms, five paper
  cranes, progress visible, fall and recovery, a completion state.
  Keyboard and touch.
- The interface of the reference, in Spanish: crane count, working
  contrast, pause, sound and full screen icons, a short hint, and round
  outlined touch buttons for left, right, sword and jump.
- Parallax: at least three depth layers at different rates, with
  fog or value shift between them.

## Telemetry and test hooks (the checks read these)

window.__umbral = { started, playerX, playerY, layers, goalTotal,
goalCollected, consoleErrors } with live values, plus
window.__umbral.start() to begin play programmatically (play also
begins by click, tap or key).

The checks gate is wired in anvil.json and runs the checks harness
install and node tools/checks/umbral_check.mjs (spec checks C1 to
C5 plus S6).

## Fairness contract

- Same model as the direct pass: GPT-6.3 Astra at every station
  (this repo's decision 0001). Same caps family as the owner's
  arena experiment: anvil.yaml efficiency (max_run_tokens 2000000,
  max_runtime_turns 100, station budgets as configured). Cost is
  reported in dollars first, from the gateway logs.
- The brief stays at brief level on purpose. Elaborating it is the
  line's work, exactly as it was the direct pass's work. Do not ask
  the owner to elaborate it mid-run.
- No manual rescue. If the run fails the checks gate or the panel,
  it is recorded as failed, with loopbacks and cost.
- The run stops at the human gate on its branch. Nothing merges to
  main and nothing publishes.

## Write set

The builder and test-writer may write: index.html and other root
HTML files, src/**, js/**, css/**, assets/**, tests/**. Everything
in anvil.json protected_paths is off limits, including the spec,
anvil.yaml, anvil.json, the runtime wrappers, tools/checks/,
package.json, package-lock.json and skills/.

## Builder report required literals

The builder report must contain this literal, truthfully earned:
window.__umbral

Deliberate filing choice, recorded by the operator: this order does
not repeat the arena experiment's spec SHA-256 report literal. That
requirement is a known harness defect under a separate owner
decision; tonight's question is what the line builds, not whether
its report carries a hash.

## This run's variable

The factory ceremony itself. Model, brief and caps are held as
constant as the routes allow; what differs from the direct pass is
everything the line wraps around the model: spec, stations, checks,
panel, gates.

- risk_hints: 
- status: new

## Upstream steps

- intake: executed
- spec-writer: executed
- test-writer: executed
- builder: executed
- builder: executed
- builder: executed
- builder: failed
- build-restored: completed
- checks-gate: failed
- loopback: loopback
- builder: executed
- builder: executed
- checks-gate: passed
- reviewer-spec: executed

## Run context

Read the upstream work before you start; it is the input your station builds on.

- Spec for this order: .openspec/specs/umbral/spec.md
- Output of intake: runs/wo-gh-1/intake.output.md
- Output of spec-writer: runs/wo-gh-1/spec-writer.output.md
- Output of test-writer: runs/wo-gh-1/test-writer.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of reviewer-spec: runs/wo-gh-1/reviewer-spec.output.md

## Executed evidence

The controller, not the builder, ran the project checks on the exact files under review. Count this output as executed results. That you cannot run a browser or a command yourself is not a defect of the product: name it as a limit of the review, and base the verdict on defects that the source or the evidence shows. Contradictory or failing evidence is still a finding.
The controller also replayed the filed journey at every declared viewport. In its trace, dispatched states the real input of each action: touch, pointer or keyboard. Rendering is judged by the design and UX reviewers, who receive the frames.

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

## Loopback feedback (attempt 2 of 3)

This is a re-review. The previous attempt was sent back by checks-gate to builder. Judge the work as it is now, and check that each finding below is resolved; do not pass a finding that is still open.

Reason: Gate checks failed; completeness: checks gate verdict for attempt 4 is fail, not pass

- completeness gap: checks gate verdict for attempt 4 is fail, not pass
- # Checks Gate: pre-review
  Basis: builder_delta
  Attempt: 4
  
  # Check Commands
  ## Command 1: npm --prefix tools/checks ci
  Exit code: 0
  Output:
  ```
  
  added 2 packages, and audited 3 packages in 327ms
  
  found 0 vulnerabilities
  
  ```
  
  ## Command 2: node tools/checks/umbral_check.mjs
  Exit code: 1
  Output:
  ```
  C1: PASS telemetry present, consoleErrors=0, pageErrors=0
  S6: PASS goalTotal=5, goalCollected=0
  C5: PASS layers=5
  C6: PASS lang=es
  C2: PASS sampled=1730 meanSpread=10.0 saturated=0 blueGreen=780/785 
  C3: PASS playerX 0 -> 251.76666666666628
  C4: FAIL playerY baseline=687 maxDeviation=0.0
  1 CHECK(S) FAILED: C4
  
  ```

## Output contract

Your complete answer is exactly one review JSON object written to runs/wo-gh-1/reviewer-security.review.json. The free output transcript stays as provenance and is never parsed for a review.
