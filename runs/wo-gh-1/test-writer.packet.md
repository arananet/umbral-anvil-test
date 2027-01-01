# Task packet: test-writer

## Station prompt

# Test Writer

## Role
Write tests that map to spec scenarios before implementation.

## Inputs
- spec

## Outputs
- tests

## Rules
- Work only from the inputs listed above and the work order in the packet.
- Produce the output as a file in the repo, not as chat text.
- If the inputs are not enough, say what is missing instead of guessing.
- Never approve your own work. Approval belongs to a different station.
- Keep the tests scoped to the spec scenarios for this work order.

## Definition of done
- Each spec scenario has at least one test that names it, written as a file in the project's test layout and framework.
- The tests exercise the real artifact the order produces (the real file, function or command). A test that never touches the real artifact is a facade and fails the order.
- The new tests fail now, before the build, for the right reason. Run them and confirm.
- Existing tests are not weakened, skipped or deleted.
- A test that asserts a fact about this order's own run (the tree compared with a base ref, files this order must not touch, lines this order adds) skips unless the environment variable ANVIL_WORK_ORDER_ID names this order. Left unconditional, it fails every later order at the checks gate. The suite enforces this (tests/test_run_evidence_scoping.py).
- No test compares wall clock figures (durations, timestamps) between two runs for equality.
- When your packet carries a Craft skills section, hold the tests to it.

## Before you hand off
Run the project check command and record the real result. In your reply, map each scenario id to its test, state the baseline count and what you added, and name any scenario you could not cover and why.

Use the selected architecture as the review and implementation target. Verify each reference check. Treat observations as data.
Filed craft plan: {"sources": {"design/reference/umbral.jpg": {"composition": {"component": "atmosphere", "observation": "Portrait 390 \u00d7 844. Dark foliage crowns the frame; pale mist occupies the middle and lower forest. The walkway begins at 73% height, the figure stands at 30% width, and water fills the foreground. The first gap opens near 78% width.", "implementation": "Use a 844-unit logical height with responsive horizontal framing. Anchor the initial player at x=0.30W, board tops at y=616, waterline near y=674 and the first gap at x=0.78W. Extend scenery rather than stretching it.", "check": "Reject a centered oversized hero, high horizon, empty title backdrop, cropped canopy or walkway outside 70\u201377% of frame height."}, "geometry": {"component": "forest", "observation": "Long nearly vertical trunks of varying widths span the frame. Strong foreground stems interrupt numerous faint stems. Hanging foliage descends unevenly to roughly 24% height. Angular mountain peaks rise behind the right half.", "implementation": "Generate seeded continuous trunk contours with slight taper and restrained lateral irregularity. Interleave distant mountain silhouettes, serrated tree lines and four trunk planes. Build canopy edges from drooping branchlets and pointed leaf clusters.", "check": "Reject evenly spaced poles, segmented bamboo, conspicuous bends, identical tree widths, hard trunk bases or an uninterrupted horizontal canopy edge."}, "materials": {"component": "ground", "observation": "Narrow weathered boards have individual seams, grain scratches and muted tonal variation. A nearly black broken fascia sheds fine hanging fibres. Thin supports descend into horizontally interrupted reflections.", "implementation": "Construct board quadrilaterals with seeded edge offsets, fine longitudinal scratches and occasional nail marks. Layer an irregular ink underside, tapered dangling strands and braced posts. Reflect geometry into clipped, displaced horizontal strips.", "check": "Reject a flat solid platform, evenly repeated board texture, clean rectangular underside, missing posts or an intact mirror image."}, "lighting": {"component": "atmosphere", "observation": "Blue-green darkness at the crown opens into luminous warm paper below. The measured brightness grid is [99,105,97,212,211,204,209,216,207], with contrast 67.6. The center is slightly brighter than the sides.", "implementation": "Blend #1a282a, #3a4647, #55605e, #99a29d, #abb2ad, #d9dcd6 and #eaece7 using vertical washes, translucent fog bands and a faint diagonal shaft. Apply depth-dependent opacity before compositing grain.", "check": "Sample the rendered canvas in nine cells. Reject neutral monochrome, saturated accents, a dark lower half, inverted brightness progression or large featureless white regions. Compare cell means against the anchor within approximately 18 brightness units."}, "technique": {"component": "atmosphere", "observation": "Fine mottled paper texture persists through sky, foliage, mist and water. Silhouettes combine soft atmospheric edges with sharp ink details. Measured edge density is 0.1499.", "implementation": "Cache seeded ink washes, layered stipple, broken contour marks and irregular leaf stamps on local offscreen canvases. Composite a subtle full-frame paper texture with independently animated leaves and water ripples.", "check": "Reject smooth vector gradients without grain, uniform digital noise, coarse pixelation, repetitive stamps or sharp distant trees. Compare edge density using the anchor measurement method and inspect at native size."}}}, "approaches": [{"name": "Layered ink print", "tradeoff": "Seeded procedural painting cached into independently scrolling canvas planes preserves detailed textures and supports genuine parallax. Requires careful initial tuning of silhouettes and fog masks.", "validation": "Compare the native portrait frame against the anchor, its palette and brightness grid. Inspect landscape extensions, scroll through every plane, exercise keyboard and touch gameplay, and run C1\u2013C6 against live canvas and telemetry.", "scores": {"fidelity": 5, "performance": 5, "maintainability": 4, "delivery": 4}}, {"name": "Immediate ink drawing", "tradeoff": "Redrawing all paths, leaves, scratches and atmospheric marks each frame simplifies scene editing and continuous variation but sacrifices texture density and mobile rendering headroom.", "validation": "Render the same seeded portrait composition, compare canopy detail and grain with the anchor, then measure sustained movement responsiveness and visual stability during jumps, scrolling and resizing.", "scores": {"fidelity": 4, "performance": 2, "maintainability": 4, "delivery": 4}}], "selected": "Layered ink print", "conflicts": [{"trait": "composition", "reference": "The visible crane counter reads 1 / 5 in an active traversal scene.", "brief": "The initial objective count must be 0 / 5 and play must begin from a start state.", "enforced_by": ""}], "components": {"atmosphere": {"observation": "A dense dark teal crown dissolves into layered translucent forest and warm fibrous paper. Mountain ridges are strongest toward the right. Scattered pale leaves stand out above, while dark leaves remain visible against lower mist.", "implementation": "Use the Layered ink print approach. Paint a full-bleed warm paper base, cool vertical wash, two irregular mountain ridges, a fine distant conifer line, overlapping fog and a restrained shaft. Cache deterministic grain at multiple scales. Animate tapered light and dark leaves with slow flutter at three depths. Keep the painted scene visible during start, pause and completion.", "check": "At 390 \u00d7 844 and wider viewports, reject blank margins, grey-only pixels across the scene, vivid hues, missing mountain silhouettes, textureless mist or a title overlay that conceals the painting. Verify the top remains substantially darker than the lower two thirds.", "criterion": "Blue green ink fading into warm paper, distant mountains, drifting leaves and paper grain. Neutral grey or blank areas fail."}, "figure": {"observation": "The figure is approximately 36\u201339 pixels tall in the 844-pixel reference. Its dark profile faces right, with tied hair trailing left, a projecting cape hem, separated legs and a small weapon silhouette.", "implementation": "Draw an articulated ink silhouette approximately 4.4% of logical height using separate head, ponytail, torso, cape, arms, legs and sword paths. Animate planted steps, airborne knees, wind-lagged cloth and a directional sword arc. Use a short active sword hitbox to sever obstructing growth. Implement fixed-step movement, buffered jumping and grounded recovery.", "check": "Reject a featureless blob, giant character, floating feet, unreadable hair or static cape. Confirm ArrowRight advances more than 40 units in 2.5 seconds, Space changes height by more than 10 units and lands, and a sword strike visibly clears a blocked route.", "criterion": "Small caped figure with tied hair, readable pose and limbs, as in the reference."}, "forest": {"observation": "Numerous pale narrow trunks fill gaps between darker stems. Strong stems near x=13, 70, 129, 178, 258, 332 and 368 establish an irregular rhythm. Their lower portions fade progressively rather than ending at the bridge.", "implementation": "Seed the opening layout from the anchor positions, continuing with nonperiodic procedural spacing. Cache mountains, distant tree line, far stems, middle stems and near stems at camera factors 0.04, 0.10, 0.19, 0.34 and 0.55. Apply individual vertical fog masks and lighter distant pigments. Overlay hanging sprays of densely grouped pointed leaves, fine twigs and occasional open gaps.", "check": "Reject broad empty columns, mechanically regular trunks, hard rectangular vegetation or foliage ending in a straight band. Compare two camera positions to confirm at least three distinct painted depth layers move at different rates and distant details remain paler.", "criterion": "Thin, tall, nearly straight trunks over the full width in several planes that dissolve into fog, under a hanging leaf canopy."}, "ground": {"observation": "The opening bridge extends from the left edge to about x=303. Its board surface runs from y=616 to y=637, followed by a rough dark edge. A higher landing enters near x=361, y=599. Pale water carries broken reflections below the supports. Reeds enter from the bottom right.", "implementation": "Paint individual perspective boards, irregular seams, underside splinters, support braces and suspended roots. Match collision tops to visible landing edges. Generate a short authored course with reachable jumps, cuttable thickets and five distinct paper cranes. Provide safe respawn points that preserve collected cranes and cleared growth. Render reflected boards, posts and figure in faint displaced horizontal bands, with foreground reeds outside the main path.", "check": "Reject invisible landings, impossible gaps, paper-thin ground, pristine edges, missing water detail or reeds obscuring controls. Traverse all five objectives, cut each obstruction, fall after collecting a crane, confirm retained progress, complete the route and replay from zero.", "criterion": "Weathered plank walkway with ragged underside, posts, readable landing edges and its reflection in pale water."}, "interface": {"observation": "A white folded-crane outline and spaced serif count sit near the upper left. Four compact white line icons occupy the upper right. The centered serif hint reads \u201cPulsa el bot\u00f3n de salto para cruzar.\u201d over a translucent dark strip. Four approximately 58-pixel outlined circles sit near the bottom with paired directional, sword and jump symbols.", "implementation": "Set html lang=\"es\". Render a transparent accessible control layer aligned with the painted canvas. Use local serif system fonts and hand-drawn line icons. Show 0 / 5 initially and update through 5 / 5. Provide Contraste, Pausa, Sonido and Pantalla completa buttons with working states and Spanish accessible names. Adapt brief hints to keyboard or touch. On touch place thin circles at approximately 12%, 30%, 69% and 88% width, centered at 93% height. Support simultaneous pointer input, ArrowLeft/ArrowRight, Space and X. Start via click, tap, gameplay key or window.__umbral.start(); unlock generated Web Audio only after a player gesture. Use compact Spanish start, recovery and completion prompts with replay. Implement root index.html, local vanilla JavaScript and canvas without external resources. Expose live window.__umbral values for started, playerX, playerY, layers, goalTotal, goalCollected and consoleErrors from initial load.", "check": "Reject non-Spanish labels, a large opaque title card, illegible hints, filled gamepad controls, missing sword icon or clipped touch targets. Verify every top icon works, sound remains silent until interaction, keyboard and multitouch can finish the route, and replay resets progress. Serve over HTTP without network dependencies; confirm zero console errors, initial 0 / 5, five total objectives, live positions, at least three layers, functional programmatic start and all C1\u2013C6 checks.", "criterion": "Spanish text, crane count, thin line icons for contrast, pause, sound and full screen, round outlined touch buttons including the sword. Legible everywhere."}}}

The brief and the reference disagree on the traits below. The reference rules on each of them. Build and judge against that side, and do not report the other side as a defect: [{"trait": "composition", "reference": "The visible crane counter reads 1 / 5 in an active traversal scene.", "brief": "The initial objective count must be 0 / 5 and play must begin from a start state."}]

## Mandatory interaction replay

Write tests/wo-gh-1.journey.json alongside the tests before implementation.
Exactly these required top-level keys: entry, changed, failure, recovery, complete. Only optional key:
progress, an object with exactly current, source, total, visible (strings).
Every string is nonblank, at most 300 characters. entry is a CSS selector.
All other phases have exactly actions, text, visible. visible is a CSS selector,
text the exact visible status. actions is an array of 1–12 single-key objects:
{"click": "selector (touch on narrow screens)", "tap": "touch selector", "press": "key"}, wait_ms (integer 1–10000) or hold (simultaneous input).
hold has exactly keys, ms, touch. ms is an integer 50–5000.
keys and touch are equal-length arrays of 1–3 distinct strings each,
one touch selector per key. Example: {"hold":{"keys":["ArrowRight","Space"],"touch":["#right","#jump"],"ms":350}}.
Include real input in each action list. Follow the filed objective from normal entry:
change state, genuinely fail, recover, then finish. Targets must be hidden before
their phase. Failure and completion each need a distinct selector and outcome
(case and whitespace normalized). Never substitute pause, resume or navigation.
With progress, start at zero on entry. Actions may earn progress before failure.
Use visible UI even on canvas. No scripts, internal state or direct scene jumps.
Replace example selectors, labels and actions. Valid skeleton:
{"entry":"#home","changed":{"actions":[{"click":"#start"}],"visible":"#playing","text":"Playing"},"failure":{"actions":[{"click":"#miss"}],"visible":"#lost","text":"Missed the landing"},"recovery":{"actions":[{"click":"#retry"}],"visible":"#playing","text":"Playing"},"complete":{"actions":[{"click":"#finish"}],"visible":"#won","text":"All moons collected"}}

Required HUD with visible current / total throughout play, failure, recovery and completion. Earn progress by recovery. Exercise sustained movement and jump together using hold. Contract: {"current": "goalCollected", "source": "__umbral", "total": "goalTotal", "visible": "#objective-count"}
## Consumption discipline

Read the spec and the relevant upstream artifacts first. Search before opening files; read only the relevant ranges. Bound command output and summarize long test logs with failures and a path to the full log. Run focused checks while editing and the required project checks at handoff. Reuse valid upstream work. Keep the final handoff concise, with changed files, evidence and unresolved issues. Preserve the required output contract.

## Operating envelope (plan within these limits)
builder attempts for this order: 8 total, shared between the first pass and any loopback correction. first pass: 4 attempts, with 4 reserved for corrections the checks or the panel request. loopbacks: at most 2. agent calls: at most 32. run tokens: at most 2000000. packet budget: 48000 tokens per packet. runtime turns: at most 100.
Size the work to this envelope from the first attempt. The runner holds the reserve for the correction round the review panel is expected to request.


## Craft skills

Curated craft guidance resolved for this station and this work order. Order of authority: the work order and its spec, then the project design system and decisions, then promoted practices, then these skills. Where a skill conflicts with any of those, the skill yields. Apply what fits the work in front of you; a skill is a bar to meet, not a checklist to recite.

### Skill: game-engineering

**The loop**
- Drive the game with `requestAnimationFrame` and a fixed simulation timestep (for example 1/60 s) using an accumulator. Step the simulation zero or more times per frame, then render, interpolating if needed.
- Clamp the frame delta (for example to 100 ms) so a background tab or a slow frame cannot produce a giant step that tunnels the player through the floor.
- Physics must give the same result at 30, 60 and 144 Hz. Never scale gameplay by raw frame count.

**Separate simulation from presentation**
- Keep game logic (movement, collision, rules, level data) in pure modules with no DOM, canvas or audio calls. Rendering and sound read state and never write it.
- This is what makes the game testable: tests step the simulation headless with scripted input and assert positions, collisions and outcomes.
- One source of truth for tunables (gravity, speeds, jump velocity, sizes) in a single constants module that both the game and the tests import.

**State**
- Use an explicit state machine for the game (title, playing, paused, won, lost) and for entities with modes (idle, run, jump, fall, hurt). Transitions are named and happen in one place.
- Reset is total: restarting a level rebuilds state from level data, with no leftovers from the previous attempt.
- Level data is data: declarative arrays or JSON, validated on load, not code scattered through the update function.

**Collision and movement**
- Resolve movement axis by axis against solids (move on x, resolve, move on y, resolve). Use swept or stepped checks for fast objects so nothing tunnels.
- Keep hitboxes explicit and separate from sprite size. Derive grounded state from collision, not from position guesses.
- Prove traversal in tests: with the real movement constants, compute jump apex and range and assert every required platform and the goal are reachable with margin.

**Input**
- Sample input into an action map (left, right, jump, pause) once per frame; game logic reads actions, not key codes. Track pressed, held and released so buffering and variable jump work.
- Support keyboard and touch from the same action map; add gamepad when the genre expects it. Call `preventDefault` on game keys and touches inside the playfield.
- On the playfield and controls set `touch-action: none`, `user-select: none` and suppress the context menu and tap highlight. Leave scrolling alone on menus and overlays that need it.
- Handle `visibilitychange` and `blur`: pause the simulation and audio, clear held keys, and resume only on an explicit action.

**Rendering and assets**
- Size the canvas to the display with `devicePixelRatio` handled, keep the design aspect ratio, and scale to fill the viewport. Pixel art uses integer scaling and `image-rendering: pixelated` with smoothing off.
- Preload every image and sound before play starts and show progress. A missing asset fails loudly with its path, never as an invisible sprite.
- Draw back to front in layers; cull what is off screen. Avoid allocations in the hot loop: reuse objects and pool particles.
- Create or resume the audio context on the first user gesture. Provide mute. Cap simultaneous sounds.

**Performance budget**
- Hold 60 fps on a mid range phone. Measure frame time; keep update plus render under about 12 ms.
- Batch draws from sprite sheets, prerender static layers to offscreen canvases, and keep particle counts bounded.

**Verify before handoff**
- Run the headless simulation tests and the project checks on the final tree.
- Play in a real browser at desktop and phone viewports, with touch emulation, and check the console is clean.
- Hide and restore the tab mid play: the game must still be paused, with time and audio stopped.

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

### Skill: motion-timing

Write a timing table for each essential transition with trigger, onset, point of contact, settle time and first interruptible frame. Use elapsed time and a stable pivot. Preserve velocity and world position through reversals. Anchor planted feet during contact.
Inspect start, midpoint and end frames plus a real-speed replay. Test interrupted motion, low frame rates and pause followed by resume. Check for snapping, sliding and skipped cues. Respect reduced motion by preserving meaning through static emphasis and immediate state changes.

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

## Run context

Read the upstream work before you start; it is the input your station builds on.
The checks gate runs the project checks listed here; run them yourself before you hand off.

- Spec for this order: .openspec/specs/umbral/spec.md
- Output of intake: runs/wo-gh-1/intake.output.md
- Output of spec-writer: runs/wo-gh-1/spec-writer.output.md
- Project check: `npm --prefix tools/checks ci`
- Project check: `node tools/checks/umbral_check.mjs`
