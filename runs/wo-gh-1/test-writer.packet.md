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
Filed craft plan: {"sources": {"design/reference/umbral.jpg": {"composition": {"component": "atmosphere", "observation": "The upper third is dark and crowded; the lower two thirds dissolve into pale open paper. A tiny figure occupies a narrow horizontal ledge near the bottom.", "implementation": "Preserve the vertical contrast and scale disparity. Adapt the opening to the brief: place the figure at 27% width and 76% height, with a towering bamboo boundary beginning near 58% width. Carry the overhead darkness across the frame as the player enters.", "check": "Reject an opening with a centered hero, evenly distributed trees, insufficient white foreground or a forest that reads as a distant backdrop rather than an immense boundary."}, "geometry": {"component": "forest", "observation": "Long, closely spaced vertical strokes of unequal width descend from a ragged canopy. Fainter stems overlap behind darker ones. The low platform supplies a strong horizontal counterpoint.", "implementation": "Generate seeded clumps of leaning, tapered culms from irregular internodes with dark paired node rims, pale collars and branching lanceolate leaf clusters. Vary spacing, thickness and occlusion by depth.", "check": "Reject smooth uninterrupted poles, regular fence spacing, identical repeating clumps, missing node rings or a canopy composed of round blobs."}, "materials": {"component": "atmosphere", "observation": "Dark fibrous marks bleed into mottled light paper. The supplied palette has slight channel differences despite its grayscale appearance; contrast is 67.6.", "implementation": "Interpret reference values as luminance only. Composite grayscale dry-brush gaps, diluted underpainting, pooled ink edges and fine seeded paper grain over the entire canvas, including the white field.", "check": "Reject unequal RGB channels, flat digital white expanses, uniform noise obscuring the figure, crisp geometric contours or solid featureless black masses."}, "lighting": {"component": "atmosphere", "observation": "The brightness grid is 99,105,97 across the top, 212,211,204 through the middle and 209,216,207 below. Darkness is overhead; luminous fog erases distant detail.", "implementation": "Use the interior as the closest tonal match to the grid. Fade distant culms toward paper with vertically graduated wash, retain midground silhouettes and reserve near-black for foreground accents. Keep the opening's left side brighter per brief.", "check": "Reject an interior whose upper band is as bright as the ground, whose planes have equal contrast, or whose fog hides landing edges and the player."}, "technique": {"component": "forest", "observation": "The thumbnail combines fine broken vertical marks with soft irregular canopy edges and sparse flecks. Measured edge density is 0.1499; detail is concentrated rather than uniformly distributed.", "implementation": "Cache seeded raster ink passes on offscreen canvases. Layer translucent wobbling brush ribbons, stippled leaf sprays and sparse dry-brush scratches. Move four independently painted planes at distinct camera rates.", "check": "Reject crawling procedural noise, visible tile seams, mechanically sharp silhouettes, uniform detail across the white field or layers that appear locked together during walking."}}}, "approaches": [{"name": "Layered ink scroll", "tradeoff": "Seeded, cached canvas paintings preserve intricate brushwork and stable grain while keeping per-frame work low. Requires careful chunk overlap and cache management.", "validation": "Inspect opening, threshold and interior frames at desktop and phone sizes; traverse chunk boundaries in both directions; verify grayscale pixels, independent layer displacement and a complete collectible route.", "scores": {"fidelity": 5, "performance": 5, "maintainability": 4, "delivery": 5}}, {"name": "Live brush theatre", "tradeoff": "Redraw individual procedural strokes and leaf clusters every frame for flexible deformation and wind. Simpler scene storage, but dense foliage increases rendering cost and risks shimmer.", "validation": "Compare stationary frame stability, canopy detail, touch responsiveness and frame pacing during continuous movement through the densest forest section.", "scores": {"fidelity": 4, "performance": 2, "maintainability": 3, "delivery": 3}}], "selected": "Layered ink scroll", "components": {"atmosphere": {"observation": "The reference uses pale mist between dark hanging foliage and the ground. The brief additionally requires a transition from exposed white space into layered forest depth.", "implementation": "Use the layered ink scroll approach. Paint distant mist stems, rear grove, middle grove and foreground bamboo at camera factors 0.18, 0.42, 0.72 and 1.12. Interleave translucent grayscale fog and increase overhead coverage through the threshold. Apply fixed paper grain last. Keep all rendering local to vanilla canvas.", "check": "Reject a flat lateral pan, abrupt exposure changes, visible cache seams, tinted pixels or foreground occlusion that makes the route unreadable. Verify four visibly distinct displacements and matching live telemetry.", "criterion": "Ink wash and fog separate foreground, middle distance and background."}, "figure": {"observation": "The small dark figure is readable against pale paper through a forward pose, separated limbs and a compact clothing silhouette. Its scale emphasizes the forest.", "implementation": "Draw a small ink traveler about 4% of viewport height with a bowed head, short cloak, trailing hem and articulated legs. Animate stride from distance traveled, tuck legs during jumps and settle on landing. Preserve a pale local wash behind the silhouette in dark areas.", "check": "Reject a dot-like or oversized avatar, fused legs throughout walking, sliding feet or lost silhouette. Holding right for 2.5 seconds must advance over 40 world units; Space must produce a visible rise over 10 units and return to standing height.", "criterion": "Readable pose, limbs and clothing silhouette at game scale."}, "forest": {"observation": "The reference has a dense upper mass and overlapping slender stems fading into mist. Explicit segmented bamboo and a right-hand opening wall are brief requirements.", "implementation": "Build staggered clumps with shared root origins, varied culm lean, tapered internodes, offset node lips and fine side branches. Paint overlapping pointed leaves in directional sprays over layered canopy washes. Cache deterministic overlapping world chunks; leave irregular light channels through the interior.", "check": "Reject generic tree trunks, bare rods, cloned leaf fans, evenly spaced nodes across neighboring culms or a detached canopy. At the threshold, verify that multiple clumps and node rings remain distinguishable at play scale.", "criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes."}, "ground": {"observation": "A thin dark ledge anchors the figure above pale space, with broken brush edges and short supports. Traversable interior terrain is inferred from the game brief.", "implementation": "Begin on a long uninterrupted paper bank, then introduce staggered ink-washed earth shelves and bamboo footbridges. Draw firm dry-brush landing lips, faint undersides and contact shadows from the collision geometry. Place five pale outlined leaf seals along a reachable route with forgiving jumps, coyote time and safe recovery.", "check": "Reject floating feet, invisible collision boundaries, platforms indistinguishable from background marks, blocked initial walking or unreachable seals. Complete the route using both keyboard and touch; verify exactly five unique pickups and a completion state.", "criterion": "Visible contact with traversable terrain and readable landing edges."}, "interface": {"observation": "The reference uses restrained upper text and small circular illustrated controls near the bottom. The game brief requires an explicit objective, progress and device-appropriate input hints.", "implementation": "Use a quiet 'Umbral' start inscription and 'Gather 5 leaf seals' with a drawn leaf and live count. Show keyboard hints for arrows and Space or thumb-sized ink-ring left, right and jump controls for touch. Start on click, tap, key or window.__umbral.start(). Finish with a restrained completion inscription and replay action. Expose live started, playerX, playerY, layers, goalTotal, goalCollected and consoleErrors from load.", "check": "Reject oversized overlays, low-contrast instructions, touch controls covering landing targets or an unexplained objective. Verify clean load with zero errors, initial 0/5 progress, all start paths, simultaneous touch movement and jump, accurate live telemetry and completion at 5/5.", "criterion": "Legible illustrated controls and localized hints appropriate for the input device."}}}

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
builder attempts for this order: 6 total, shared between the first pass and any loopback correction. loopbacks: at most 2. agent calls: at most 32. run tokens: at most 2000000. packet budget: 48000 tokens per packet. runtime turns: at most 100.
Size the work to this envelope from the first attempt and hold a reserve for the correction round the review panel is expected to request.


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

## Run context

Read the upstream work before you start; it is the input your station builds on.
The checks gate runs the project checks listed here; run them yourself before you hand off.

- Spec for this order: .openspec/specs/umbral/spec.md
- Output of intake: runs/wo-gh-1/intake.output.md
- Output of spec-writer: runs/wo-gh-1/spec-writer.output.md
- Project check: `npm --prefix tools/checks ci`
- Project check: `node tools/checks/umbral_check.mjs`
