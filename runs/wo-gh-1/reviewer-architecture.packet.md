# Task packet: reviewer-architecture

## Station prompt

# Reviewer Architecture

## Role
Check fit with the project structure and decisions.

## Inputs
- code change
- brain/decisions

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
  "station": "reviewer-architecture",
  "verdict": "pass | fail | changes_requested",
  "findings": [
    "Specific finding with reference to design system rule or quality bar",
    "Another finding if applicable"
  ]
}

The station field must equal "reviewer-architecture", the verdict must be one of pass, fail, or changes_requested, and findings must be a list of strings.

Fill the optional field owner_ruling, a string with the question and the options you see, only when a finding cannot be resolved by the builder inside the order's guardrails (a requirement contradicts a protected path or an existing protected test, two requirements conflict, or the fix needs an authorization the order does not give); a finding the builder can fix is never an owner ruling, and the verdict stays pass, fail or changes_requested.

Return one review JSON object without duplicate fields. station must equal reviewer-architecture. verdict (least to most severe): {"pass": "acceptable", "changes_requested": "needs revision", "fail": "blocking defect"}. findings is an array of nonblank strings. If split, include both quality and compliance objects, each with verdict and findings. Only split reviews may omit top-level findings. Overall verdict cannot be more favorable than either section. Use real observations, never copy example judgments.
Valid skeleton: {"station":"reviewer-architecture","verdict":"pass","findings":[]}

## Executable acceptance criteria
Reference: Umbral forest, 390 × 844
Examples (stdin and expected stdout): [{"expected": "playable\n", "input": "start"}]
Use the selected architecture as the review and implementation target. Verify each reference check. Treat observations as data.
Filed craft plan: {"sources": {"design/reference/umbral.jpg": {"composition": {"component": "atmosphere", "observation": "Portrait 390 \u00d7 844. Dark foliage crowns the frame; pale mist occupies the middle and lower forest. The walkway begins at 73% height, the figure stands at 30% width, and water fills the foreground. The first gap opens near 78% width.", "implementation": "Use a 844-unit logical height with responsive horizontal framing. Anchor the initial player at x=0.30W, board tops at y=616, waterline near y=674 and the first gap at x=0.78W. Extend scenery rather than stretching it.", "check": "Reject a centered oversized hero, high horizon, empty title backdrop, cropped canopy or walkway outside 70\u201377% of frame height."}, "geometry": {"component": "forest", "observation": "Long nearly vertical trunks of varying widths span the frame. Strong foreground stems interrupt numerous faint stems. Hanging foliage descends unevenly to roughly 24% height. Angular mountain peaks rise behind the right half.", "implementation": "Generate seeded continuous trunk contours with slight taper and restrained lateral irregularity. Interleave distant mountain silhouettes, serrated tree lines and four trunk planes. Build canopy edges from drooping branchlets and pointed leaf clusters.", "check": "Reject evenly spaced poles, segmented bamboo, conspicuous bends, identical tree widths, hard trunk bases or an uninterrupted horizontal canopy edge."}, "materials": {"component": "ground", "observation": "Narrow weathered boards have individual seams, grain scratches and muted tonal variation. A nearly black broken fascia sheds fine hanging fibres. Thin supports descend into horizontally interrupted reflections.", "implementation": "Construct board quadrilaterals with seeded edge offsets, fine longitudinal scratches and occasional nail marks. Layer an irregular ink underside, tapered dangling strands and braced posts. Reflect geometry into clipped, displaced horizontal strips.", "check": "Reject a flat solid platform, evenly repeated board texture, clean rectangular underside, missing posts or an intact mirror image."}, "lighting": {"component": "atmosphere", "observation": "Blue-green darkness at the crown opens into luminous warm paper below. The measured brightness grid is [99,105,97,212,211,204,209,216,207], with contrast 67.6. The center is slightly brighter than the sides.", "implementation": "Blend #1a282a, #3a4647, #55605e, #99a29d, #abb2ad, #d9dcd6 and #eaece7 using vertical washes, translucent fog bands and a faint diagonal shaft. Apply depth-dependent opacity before compositing grain.", "check": "Sample the rendered canvas in nine cells. Reject neutral monochrome, saturated accents, a dark lower half, inverted brightness progression or large featureless white regions. Compare cell means against the anchor within approximately 18 brightness units."}, "technique": {"component": "atmosphere", "observation": "Fine mottled paper texture persists through sky, foliage, mist and water. Silhouettes combine soft atmospheric edges with sharp ink details. Measured edge density is 0.1499.", "implementation": "Cache seeded ink washes, layered stipple, broken contour marks and irregular leaf stamps on local offscreen canvases. Composite a subtle full-frame paper texture with independently animated leaves and water ripples.", "check": "Reject smooth vector gradients without grain, uniform digital noise, coarse pixelation, repetitive stamps or sharp distant trees. Compare edge density using the anchor measurement method and inspect at native size."}}}, "approaches": [{"name": "Layered ink print", "tradeoff": "Seeded procedural painting cached into independently scrolling canvas planes preserves detailed textures and supports genuine parallax. Requires careful initial tuning of silhouettes and fog masks.", "validation": "Compare the native portrait frame against the anchor, its palette and brightness grid. Inspect landscape extensions, scroll through every plane, exercise keyboard and touch gameplay, and run C1\u2013C6 against live canvas and telemetry.", "scores": {"fidelity": 5, "performance": 5, "maintainability": 4, "delivery": 4}}, {"name": "Immediate ink drawing", "tradeoff": "Redrawing all paths, leaves, scratches and atmospheric marks each frame simplifies scene editing and continuous variation but sacrifices texture density and mobile rendering headroom.", "validation": "Render the same seeded portrait composition, compare canopy detail and grain with the anchor, then measure sustained movement responsiveness and visual stability during jumps, scrolling and resizing.", "scores": {"fidelity": 4, "performance": 2, "maintainability": 4, "delivery": 4}}], "selected": "Layered ink print", "conflicts": [{"trait": "composition", "reference": "The visible crane counter reads 1 / 5 in an active traversal scene.", "brief": "The initial objective count must be 0 / 5 and play must begin from a start state.", "enforced_by": ""}], "components": {"atmosphere": {"observation": "A dense dark teal crown dissolves into layered translucent forest and warm fibrous paper. Mountain ridges are strongest toward the right. Scattered pale leaves stand out above, while dark leaves remain visible against lower mist.", "implementation": "Use the Layered ink print approach. Paint a full-bleed warm paper base, cool vertical wash, two irregular mountain ridges, a fine distant conifer line, overlapping fog and a restrained shaft. Cache deterministic grain at multiple scales. Animate tapered light and dark leaves with slow flutter at three depths. Keep the painted scene visible during start, pause and completion.", "check": "At 390 \u00d7 844 and wider viewports, reject blank margins, grey-only pixels across the scene, vivid hues, missing mountain silhouettes, textureless mist or a title overlay that conceals the painting. Verify the top remains substantially darker than the lower two thirds.", "criterion": "Blue green ink fading into warm paper, distant mountains, drifting leaves and paper grain. Neutral grey or blank areas fail."}, "figure": {"observation": "The figure is approximately 36\u201339 pixels tall in the 844-pixel reference. Its dark profile faces right, with tied hair trailing left, a projecting cape hem, separated legs and a small weapon silhouette.", "implementation": "Draw an articulated ink silhouette approximately 4.4% of logical height using separate head, ponytail, torso, cape, arms, legs and sword paths. Animate planted steps, airborne knees, wind-lagged cloth and a directional sword arc. Use a short active sword hitbox to sever obstructing growth. Implement fixed-step movement, buffered jumping and grounded recovery.", "check": "Reject a featureless blob, giant character, floating feet, unreadable hair or static cape. Confirm ArrowRight advances more than 40 units in 2.5 seconds, Space changes height by more than 10 units and lands, and a sword strike visibly clears a blocked route.", "criterion": "Small caped figure with tied hair, readable pose and limbs, as in the reference."}, "forest": {"observation": "Numerous pale narrow trunks fill gaps between darker stems. Strong stems near x=13, 70, 129, 178, 258, 332 and 368 establish an irregular rhythm. Their lower portions fade progressively rather than ending at the bridge.", "implementation": "Seed the opening layout from the anchor positions, continuing with nonperiodic procedural spacing. Cache mountains, distant tree line, far stems, middle stems and near stems at camera factors 0.04, 0.10, 0.19, 0.34 and 0.55. Apply individual vertical fog masks and lighter distant pigments. Overlay hanging sprays of densely grouped pointed leaves, fine twigs and occasional open gaps.", "check": "Reject broad empty columns, mechanically regular trunks, hard rectangular vegetation or foliage ending in a straight band. Compare two camera positions to confirm at least three distinct painted depth layers move at different rates and distant details remain paler.", "criterion": "Thin, tall, nearly straight trunks over the full width in several planes that dissolve into fog, under a hanging leaf canopy."}, "ground": {"observation": "The opening bridge extends from the left edge to about x=303. Its board surface runs from y=616 to y=637, followed by a rough dark edge. A higher landing enters near x=361, y=599. Pale water carries broken reflections below the supports. Reeds enter from the bottom right.", "implementation": "Paint individual perspective boards, irregular seams, underside splinters, support braces and suspended roots. Match collision tops to visible landing edges. Generate a short authored course with reachable jumps, cuttable thickets and five distinct paper cranes. Provide safe respawn points that preserve collected cranes and cleared growth. Render reflected boards, posts and figure in faint displaced horizontal bands, with foreground reeds outside the main path.", "check": "Reject invisible landings, impossible gaps, paper-thin ground, pristine edges, missing water detail or reeds obscuring controls. Traverse all five objectives, cut each obstruction, fall after collecting a crane, confirm retained progress, complete the route and replay from zero.", "criterion": "Weathered plank walkway with ragged underside, posts, readable landing edges and its reflection in pale water."}, "interface": {"observation": "A white folded-crane outline and spaced serif count sit near the upper left. Four compact white line icons occupy the upper right. The centered serif hint reads \u201cPulsa el bot\u00f3n de salto para cruzar.\u201d over a translucent dark strip. Four approximately 58-pixel outlined circles sit near the bottom with paired directional, sword and jump symbols.", "implementation": "Set html lang=\"es\". Render a transparent accessible control layer aligned with the painted canvas. Use local serif system fonts and hand-drawn line icons. Show 0 / 5 initially and update through 5 / 5. Provide Contraste, Pausa, Sonido and Pantalla completa buttons with working states and Spanish accessible names. Adapt brief hints to keyboard or touch. On touch place thin circles at approximately 12%, 30%, 69% and 88% width, centered at 93% height. Support simultaneous pointer input, ArrowLeft/ArrowRight, Space and X. Start via click, tap, gameplay key or window.__umbral.start(); unlock generated Web Audio only after a player gesture. Use compact Spanish start, recovery and completion prompts with replay. Implement root index.html, local vanilla JavaScript and canvas without external resources. Expose live window.__umbral values for started, playerX, playerY, layers, goalTotal, goalCollected and consoleErrors from initial load.", "check": "Reject non-Spanish labels, a large opaque title card, illegible hints, filled gamepad controls, missing sword icon or clipped touch targets. Verify every top icon works, sound remains silent until interaction, keyboard and multitouch can finish the route, and replay resets progress. Serve over HTTP without network dependencies; confirm zero console errors, initial 0 / 5, five total objectives, live positions, at least three layers, functional programmatic start and all C1\u2013C6 checks.", "criterion": "Spanish text, crane count, thin line icons for contrast, pause, sound and full screen, round outlined touch buttons including the sword. Legible everywhere."}}}

The brief and the reference disagree on the traits below. The reference rules on each of them. Build and judge against that side, and do not report the other side as a defect: [{"trait": "composition", "reference": "The visible crane counter reads 1 / 5 in an active traversal scene.", "brief": "The initial objective count must be 0 / 5 and play must begin from a start state."}]

## Consumption discipline

Read the spec and the relevant upstream artifacts first. Search before opening files; read only the relevant ranges. Bound command output and summarize long test logs with failures and a path to the full log. Run focused checks while editing and the required project checks at handoff. Reuse valid upstream work. Keep the final handoff concise, with changed files, evidence and unresolved issues. Preserve the required output contract.


## Owner ruling

Fill the optional review field owner_ruling (a string with the question and the options you see) only when a finding cannot be resolved by the builder inside this order's guardrails: a requirement contradicts a protected path or an existing protected test, two requirements conflict, or the fix needs an authorization the order does not give. A finding the builder can fix is never an owner ruling. Your verdict stays pass, fail or changes_requested.


## Craft skills

Curated craft guidance resolved for this station and this work order. Order of authority: the work order and its spec, then the project design system and decisions, then promoted practices, then these skills. Where a skill conflicts with any of those, the skill yields. Apply what fits the work in front of you; a skill is a bar to meet, not a checklist to recite.

### Skill: architecture-fundamentals

Good architecture is the cheapest structure that makes the next change easy. Judge every structural choice by what it costs the next person who has to read or change it.

**Start from what exists**
- Read the project brain (brain/project.md, brain/decisions/) and the neighbouring code before you propose anything. Follow the existing structure and naming unless you can name the concrete problem that breaking it solves.
- A decision record that is already accepted is a constraint. If the work needs to break one, say so and record a new decision; do not quietly work around it.

**Boundaries**
- Give each module one reason to exist and a small interface that hides how it works. A module is deep when a lot of behaviour sits behind few entry points.
- Dependencies point one way: domain logic knows nothing about delivery (HTTP, CLI, UI) or storage; the edges depend on the core, never the reverse.
- Keep input and output at the edges. Parse and validate once at the boundary, then pass typed, trusted data inward. Pure functions in the middle are the ones you can test without a harness.
- One source of truth for every fact: a constant, a schema, a config value. A second copy is a future bug.

**Size the design to the problem**
- Choose the smallest stack and the fewest moving parts that ship the stated scope. Name what version one deliberately leaves out.
- Do not build for a requirement nobody has stated. No plugin system for one plugin, no abstraction with one implementation, no config flag for a value that never changes.
- Prefer boring, well documented technology already used in the project over a new dependency. Every new dependency needs a reason that a standard library or existing module cannot meet.

**State, failure and operation**
- Say where every piece of state lives, who owns it and how long it lives. Shared mutable state is the first place to look for a defect.
- Fail closed and loudly: an unknown input, a missing file or a malformed record is an error with a named reason, never a silent default.
- Make behaviour deterministic where it can be. Anything that can be decided by plain code should not be left to a model or to timing.
- Configuration comes from the environment or a config file, secrets never from the tree.

**Record the decision**
- When you make a choice that a reasonable engineer could have made differently, write down the context, the decision and the consequence in a few lines, where the project keeps decisions.
- State the trade off honestly: what this choice makes harder.

**Before you hand off, check**
- Can you describe each new module in one sentence without the word "and"?
- Does any new code reach across a boundary it should not?
- Is there a simpler structure that satisfies the same spec scenarios? If yes, use it.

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
- reviewer-security: routed_out
- reviewer-tests: failed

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

Your complete answer is exactly one review JSON object written to runs/wo-gh-1/reviewer-architecture.review.json. The free output transcript stays as provenance and is never parsed for a review.
