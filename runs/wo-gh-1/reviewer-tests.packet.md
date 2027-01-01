# Task packet: reviewer-tests

## Station prompt

# Reviewer Tests

## Role
Check that tests are real, mapped, and passing.

## Inputs
- spec
- tests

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
  "station": "reviewer-tests",
  "verdict": "pass | fail | changes_requested",
  "findings": [
    "Specific finding with reference to design system rule or quality bar",
    "Another finding if applicable"
  ]
}

The station field must equal "reviewer-tests", the verdict must be one of pass, fail, or changes_requested, and findings must be a list of strings.

Fill the optional field owner_ruling, a string with the question and the options you see, only when a finding cannot be resolved by the builder inside the order's guardrails (a requirement contradicts a protected path or an existing protected test, two requirements conflict, or the fix needs an authorization the order does not give); a finding the builder can fix is never an owner ruling, and the verdict stays pass, fail or changes_requested.

Return one review JSON object without duplicate fields. station must equal reviewer-tests. verdict (least to most severe): {"pass": "acceptable", "changes_requested": "needs revision", "fail": "blocking defect"}. findings is an array of nonblank strings. If split, include both quality and compliance objects, each with verdict and findings. Only split reviews may omit top-level findings. Overall verdict cannot be more favorable than either section. Use real observations, never copy example judgments.
Valid skeleton: {"station":"reviewer-tests","verdict":"pass","findings":["Observed the transition"],"evidence":[{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/trace.json","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/390x844-changed-pair.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/390x844-failure-pair.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/390x844-recovery-pair.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/390x844-complete-pair.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/1280x800-changed-pair.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/1280x800-failure-pair.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/1280x800-recovery-pair.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/1280x800-complete-pair.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/anchor-0-390x844-changed.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/before-390x844-changed.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/anchor-0-1280x800-changed.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/before-1280x800-changed.png","observation":"Visible change"}]}

Design and UX reviewers must include both quality and compliance objects, each with verdict and findings. Overall verdict must reflect the stricter judgment. Tests reviewers use top-level findings. Inspect the current trace and each paired image. Include nonempty findings and an evidence array in your review JSON. For each listed path include {"path":"exact relative path","observation":"what you observed in this artifact"}. For every -pair.png evidence item, design and UX must add a scores object. Grade both frames against the anchors and give the lower score per dimension as an integer 0 to 10. Below 8 requires a nonpassing quality verdict. Design keys ["composition and hierarchy", "palette and contrast", "texture", "detail", "lighting", "visual consistency", "responsive layout"]. UX keys controls, pacing, usability. Report defects with the affected action and expected behavior.
Required interaction artifacts: ["runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/trace.json", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/390x844-changed-pair.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/390x844-failure-pair.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/390x844-recovery-pair.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/390x844-complete-pair.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/1280x800-changed-pair.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/1280x800-failure-pair.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/1280x800-recovery-pair.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/1280x800-complete-pair.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/anchor-0-390x844-changed.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/before-390x844-changed.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/anchor-0-1280x800-changed.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/before-1280x800-changed.png"]

## Executable acceptance criteria
Reference: Umbral forest, 390 × 844
Examples (stdin and expected stdout): [{"expected": "playable\n", "input": "start"}]
## Consumption discipline

Read the spec and the relevant upstream artifacts first. Search before opening files; read only the relevant ranges. Bound command output and summarize long test logs with failures and a path to the full log. Run focused checks while editing and the required project checks at handoff. Reuse valid upstream work. Keep the final handoff concise, with changed files, evidence and unresolved issues. Preserve the required output contract.


## Owner ruling

Fill the optional review field owner_ruling (a string with the question and the options you see) only when a finding cannot be resolved by the builder inside this order's guardrails: a requirement contradicts a protected path or an existing protected test, two requirements conflict, or the fix needs an authorization the order does not give. A finding the builder can fix is never an owner ruling. Your verdict stays pass, fail or changes_requested.


## Craft skills

Curated craft guidance resolved for this station and this work order. Order of authority: the work order and its spec, then the project design system and decisions, then promoted practices, then these skills. Where a skill conflicts with any of those, the skill yields. Apply what fits the work in front of you; a skill is a bar to meet, not a checklist to recite.

### Skill: interaction-continuity

# Interaction continuity

Apply this to changed journeys in games and interfaces. Follow the instructions for your station. Reuse the existing spec, test, evidence and verdict formats. Skip unrelated paths.

## Spec writer

Start one step before the change and finish at the next meaningful outcome. Identify the normal entry, the visible cue for the next action, success feedback and a recovery path. For an extension, name the existing scene or screen that sets the baseline. For a new product use the filed reference and the preceding state. Specify which controls, settings, visual details and behavior carry over and which differences are intentional.

## Test writer

Exercise the normal entry with supported inputs. Include a first-time attempt with no knowledge of the solution. Wait past any temporary hint, try a plausible wrong action, then recover and finish. Cover pause, resume, failure and retry where applicable. Assert visible state and preservation of progress. Keep a regression for each failure found. Label direct scene launches, state injection and scripted optimal routes as partial coverage.

## Builder

Before review, run the changed journey through the preceding screen or scene. Use only visible instructions on the first pass. Check keyboard and touch separately when supported. Repeat after a delay and a recoverable mistake. Check the result at the narrowest supported viewport. Verify that a changed setting such as visual style, language or input mode still works across the transition.

Compare adjacent states side by side at the same viewport and settings. Inspect composition, scale, typography, motion, control response and feedback against the baseline. Prefer shared rendering and interaction code for shared behavior. Fix discrepancies and replay within budget. Attach paired captures, the input sequence, observed outcome and any untested steps to the run evidence. Keep before and after evidence for corrections.

## Independent review

- Design reviewer: inspect the paired captures against the anchor. Identify unintended changes and cite the specific frames.
- UX reviewer: attempt the journey from its normal entry without consulting the builder’s route. Explain what tells a newcomer how to proceed after a hint fades and how to recover.
- Tests reviewer: verify that the evidence exercises the transition and recovery with supported controls. Separate observed play from simulated state changes.

Request changes for a blocking interaction, unexplained discontinuity or missing evidence needed for your verdict. State the first failed step and expected behavior. A passing script alone cannot establish discoverability. If execution is unavailable, disclose the gap. Return the required station artifact even when blocked.

### Skill: test-design

A test is evidence only if it would fail when the behaviour is wrong. A suite that passes against an empty implementation, or that never touches the real artifact, is a facade and is worse than no suite because it is trusted.

**Map to the spec**
- One spec scenario, at least one test, named after the scenario it proves (S3 in the test name or docstring). A reader should be able to go from a scenario id to its test and back.
- Test the behaviour the scenario states, through the public interface. Do not assert private structure, call order or exact log text unless the spec requires it.

**Make the test able to fail**
- Before the implementation exists the new tests must fail, and fail for the right reason (the behaviour is missing, not an import error). Run them and record that.
- Exercise the real thing: read the real file the order produces, call the real function, run the real command. A test that builds its own copy of the expected output and checks the copy proves nothing.
- Assert specific values. `assertTrue(result)` and "does not raise" are rarely enough; state the expected value, count or message.
- Do not mock the unit under test, and do not mock so much that the test only checks the mocks. Fake the edges (network, clock, randomness), keep the logic real.

**Cover what breaks**
- For each scenario ask: empty, one, many; the boundary and one past it; malformed input; missing file or dependency; repeated call; wrong type. Write the cases that could plausibly fail.
- For every validation rule, test one input that passes and one that is rejected with the named reason.
- For anything computed from the tree (counts, lists, versions), compute the expected value in the test at run time instead of hard coding a number that will go stale.

**Keep tests trustworthy**
- Deterministic: no dependence on wall clock, test order, network or leftover files. Use temporary directories and fixed seeds.
- Isolated: each test sets up what it needs and cleans up. No test depends on another having run.
- Fast and readable: arrange, act, assert, with one clear reason to fail per test. Use helpers for setup so the body shows only what matters.
- Follow the project's existing test framework, layout and naming. Do not add a test dependency the project does not already use.

**Account for the suite honestly**
- State the baseline count before your change, the tests you added and the tests you edited, and why each edit was needed.
- Never weaken, skip or delete an existing test to make a run pass. If an existing test is wrong, say so and name it; that is a finding, not a cleanup.
- Reported results must reproduce against the final tree. Run the full project check command last and quote its real summary line.

## Interaction evidence
Inspect the input trace and paired frames. Report discontinuities and recovery failures.
runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/trace.json
runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/390x844-changed-pair.png
runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/390x844-failure-pair.png
runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/390x844-recovery-pair.png
runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/390x844-complete-pair.png
runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/1280x800-changed-pair.png
runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/1280x800-failure-pair.png
runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/1280x800-recovery-pair.png
runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/1280x800-complete-pair.png
runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/anchor-0-390x844-changed.png
runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/before-390x844-changed.png
runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/anchor-0-1280x800-changed.png
runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/before-1280x800-changed.png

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
836a837431f873bbc4ef95fe291f2ceb7134e0284f4de8fc998635c8bb834728

The spec is frozen. If any part of it seems wrong, stop and record
the objection in the run report; do not edit the spec.

## The task

One static page, entry index.html at the repository root, no build
step, no runtime dependencies, no network resources at runtime.
Vanilla JavaScript on canvas. The game from the brief:

- A monochrome ink painting come to life: a tiny figure on a vast
  white emptiness before a towering, dense wall of bamboo. Black,
  white and greys only. Paper grain, washed ink edges, no colour.
- The forest is bamboo drawn as bamboo: segmented culms with node
  rings, clumping growth, a leaf canopy mass. Not generic trunks.
- A complete small game: a start state, walking left and right,
  jumping, terrain or platforms inside the forest, one countable
  objective the page communicates, progress visible, a completion
  state. Keyboard and touch.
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
- builder: executed
- checks-gate: passed
- reviewer-spec: executed
- reviewer-security: routed_out
- reviewer-tests: executed
- reviewer-architecture: routed_out
- reviewer-design: executed
- reviewer-ux: executed
- approver: completed
- approver: loopback
- builder: executed
- builder: executed
- checks-gate: passed
- reviewer-spec: executed
- reviewer-security: routed_out
- reviewer-tests: executed
- reviewer-architecture: routed_out
- reviewer-design: executed
- reviewer-ux: executed
- approver: completed
- approver: loopback
- builder: executed
- builder: executed
- checks-gate: passed
- reviewer-spec: executed
- reviewer-security: routed_out

## Run context

Read the upstream work before you start; it is the input your station builds on.
The checks gate runs the project checks listed here; run them yourself before you hand off.

- Spec for this order: .openspec/specs/umbral/spec.md
- Output of intake: runs/wo-gh-1/intake.output.md
- Output of spec-writer: runs/wo-gh-1/spec-writer.output.md
- Output of test-writer: runs/wo-gh-1/test-writer.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of reviewer-spec: runs/wo-gh-1/reviewer-spec.output.md
- Output of reviewer-tests: runs/wo-gh-1/reviewer-tests.output.md
- Output of reviewer-design: runs/wo-gh-1/reviewer-design.output.md
- Output of reviewer-ux: runs/wo-gh-1/reviewer-ux.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of reviewer-spec: runs/wo-gh-1/reviewer-spec.output.md
- Output of reviewer-tests: runs/wo-gh-1/reviewer-tests.output.md
- Output of reviewer-design: runs/wo-gh-1/reviewer-design.output.md
- Output of reviewer-ux: runs/wo-gh-1/reviewer-ux.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of reviewer-spec: runs/wo-gh-1/reviewer-spec.output.md
- Project check: `npm --prefix tools/checks ci`
- Project check: `node tools/checks/umbral_check.mjs`

## Executed evidence

The controller, not the builder, ran the project checks on the exact files under review. Count this output as executed results. That you cannot run a browser or a command yourself is not a defect of the product: name it as a limit of the review, and base the verdict on defects that the source or the evidence shows. Contradictory or failing evidence is still a finding.
The controller also replayed the filed journey at every declared viewport. In its trace, dispatched states the real input of each action: touch, pointer or keyboard. Rendering is judged by the design and UX reviewers, who receive the frames.
The builder cannot edit test files. Request changes when the product fails a requirement, or when a scenario of the spec has no executed evidence at all: no check, replay or probe. List any other weakness of the test files in the optional field test_gaps, an array of strings. The report shows it to the owner and it does not send the product back.

    # Checks Gate: pre-review
    Basis: builder_delta
    Attempt: 8
    
    # Check Commands
    ## Command 1: npm --prefix tools/checks ci
    Exit code: 0
    Output:
    ```
    
    added 2 packages, and audited 3 packages in 541ms
    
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
    C3: PASS playerX 0 -> 403.1200000000013
    C4: PASS playerY baseline=548 maxDeviation=85.4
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

## TDD red check

The project checks passed before the builder ran: the new tests did not fail first. Verify that the tests exercise the new behavior and would fail without the change.

## Loopback feedback (attempt 3 of 3)

This is a re-review. The previous attempt was sent back by approver to builder. Judge the work as it is now, and check that each finding below is resolved; do not pass a finding that is still open.

Reason: R1–R2: index.html is self-contained and uses vanilla canvas rendering, segmented bamboo, node rings, clustered foliage, ink washes and full-frame paper grain.; R3: Source implements keyboard and touch movement, jumping, traversable platforms, five collectible cranes, visible progress, checkpoint recovery, completion and replay.; R4–R5: Four independently moving layers use distinct rates and opacity treatments. The required live telemetry fields and programmatic start function are present.; R6, S1–S6: Controller checks passed with zero errors, zero coloured samples among 1,730, 403.104 units of movement, 86.2 units of jump deviation, four layers and initial 0/5 progress.; Keyboard and input-mode loopbacks are resolved in source: Tab no longer starts play, gameplay keys select keyboard hints, and touch interaction restores touch controls.; Accessibility loopbacks are addressed through 44px minimum button dimensions, status regions, deliberate focus transfers, enabled viewport scaling and

- R1–R2: index.html is self-contained and uses vanilla canvas rendering, segmented bamboo, node rings, clustered foliage, ink washes and full-frame paper grain.
- R3: Source implements keyboard and touch movement, jumping, traversable platforms, five collectible cranes, visible progress, checkpoint recovery, completion and replay.
- R4–R5: Four independently moving layers use distinct rates and opacity treatments. The required live telemetry fields and programmatic start function are present.
- R6, S1–S6: Controller checks passed with zero errors, zero coloured samples among 1,730, 403.104 units of movement, 86.2 units of jump deviation, four layers and initial 0/5 progress.
- Keyboard and input-mode loopbacks are resolved in source: Tab no longer starts play, gameplay keys select keyboard hints, and touch interaction restores touch controls.
- Accessibility loopbacks are addressed through 44px minimum button dimensions, status regions, deliberate focus transfers, enabled viewport scaling and gesture suppression limited to gameplay buttons.
- R7–R9: Supplied evidence shows controller-executed checks and repository-local implementation. Final comparative acceptance remains with the owner.
- Review limit: Independent browser and command execution were unavailable. Assessment relies on supplied source and controller evidence; rendered quality and assistive-technology behavior were not independently verified.
- S1–S6 have named tests and executed controller evidence. C1 reported zero console and page errors, C2 found zero coloured samples among 1,730, C3 measured 403.104 units of travel, C4 measured 86.2 units of vertical deviation, C5 reported four layers, and S6 reported initial progress of 0/5.
- The controller exercised normal entry, traversal, failure, recovery and completion through dispatched touch input at 390×844 and pointer and keyboard input at 1280×800. Neither recorded route injected gameplay state.
- Both journeys preserved 1/5 progress through failure and recovery, then reached 5/5. The paired captures corroborate the trace and show the expected recovery and completion feedback.
- The loopback changes are present in source: intentional keyboard activation, input-dependent instructions, minimum 44px action targets, status regions, outcome focus transfer and restricted gesture suppression. The current captures corroborate the enlarged actions and input-specific instructions.
- The pre-builder green gate does not establish red-first testing. Nevertheless, the supplied tests exercise the served page, rendered canvas pixels, actual keyboard events and live telemetry. An empty implementation would fail these assertions.
- The controller reported ALL CHECKS PASS. Independent command and browser execution was unavailable. The gate and replay establish executed scenario coverage, but they do not establish that the separate Playwright suite passed.
- The revised opening, forest traversal, failure, recovery and completion frames meet the project's visual quality bars at both supplied viewport sizes.
- The previous interaction-related findings are addressed in the supplied source through intentional keyboard activation, input-dependent hints, minimum button dimensions, status announcements, focus management and restored browser zoom.
- Review used the supplied implementation, controller replay and rendered comparisons. Independent browser execution, continuous motion playback and assistive-technology testing were unavailable.
- Against the reference, the revised forest preserves the dark overhead canopy, distant mist, tiny foreground silhouette and readable platform gaps. More explicit bamboo segmentation reinforces the project's stated aesthetic.
- The bridge and reflections remain more regular than the reference's broken ink treatment, but irregular undersides, varied supports, water marks and full-frame grain maintain sufficient texture and visual separation.
- The canvas, controls, text and feedback remain neutral greys consistent with the ink, wash, mist and paper palette. Grain, irregular foliage, segmented culms and contrasting node rings remain visible.
- Four independently rendered bamboo planes use distinct movement rates of 0.16, 0.38, 0.72 and 1.12 with graduated opacity and fog, satisfying the documented depth requirement.
- The controller replay confirms touch and keyboard traversal, retained 1/5 progress through failure and recovery, and completion at 5/5. State messages and controls remain separate from the landing area.
- The controller demonstrated entry, movement, failure, recovery with preserved progress, and completion using touch and keyboard. One keyboard accessibility defect remains in the touch-control navigation.
- Review used the supplied source, rendered comparisons, controller checks and interaction trace. Independent browser execution was unavailable. Replay activation, hybrid input switching and assistive-technology announcements were assessed from source rather than independently exercised.
- The journey retains the reference's recognizable movement controls, upper-left progress indicator, distinct figure and readable landing edges. The objective and input-specific instructions remain available during ordinary play rather than disappearing after a timer.
- Failure clearly identifies the fallen figure and offers one recovery action. The restored position, visible next crane and repeated jump instruction support another attempt without losing progress. Completion replaces gameplay controls with an explicit 5/5 outcome and replay action.
- Keyboard activation: the focusable Left, Right and Jump buttons have pointer handlers only. During play, onkeydown intercepts Enter and Space, hides the touch controls and treats Space as a jump regardless of which button has focus. Make each focused button activate its labeled action, or provide an accessible alternative without misleading focusable controls.
- The previous entry and input-mode findings are addressed in source: Tab and modifier keys no longer start play, keyboard input selects keyboard hints independently of viewport width, and touch input restores the touch controls.
- The previous touch-target and zoom findings are addressed. Buttons have a 44px minimum height and width, movement controls measure 58px square, the viewport permits scaling, and gesture suppression is restricted to gameplay buttons.
- The crane counter and caption now use status roles. Failure and completion transfer focus to descriptively linked recovery and replay buttons, while recovery returns focus to the caption. These changes address the previous accessible-status finding.

## Output contract

Your complete answer is exactly one review JSON object written to runs/wo-gh-1/reviewer-tests.review.json. The free output transcript stays as provenance and is never parsed for a review.
