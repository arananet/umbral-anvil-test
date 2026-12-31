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
Filed craft plan: {"sources": {"design/reference/umbral.jpg": {"composition": {"component": "atmosphere", "observation": "The upper third is a continuous dark canopy with grid brightness 99, 105, 97. The lower two thirds open into pale mist at 204\u2013216. The tiny figure leaves the forest overwhelmingly large.", "implementation": "Preserve the vertical dark-to-pale transition inside the forest. Following the brief, open on expansive white paper with the figure near the lower left and the bamboo mass rising on the right.", "check": "Reject an opening filled edge to edge with forest, an oversized figure, or an interior without substantial luminous mist below the canopy."}, "geometry": {"component": "forest", "observation": "Long, narrow vertical marks descend from irregular foliage clusters. Intervals, widths and visible lengths vary. A thin horizontal landing cuts across the vertical rhythm.", "implementation": "Generate seeded bamboo clumps with leaning segmented culms, swollen joints, broken node rings, branching twigs and pointed leaf sprays. Reserve horizontal strokes for playable terrain.", "check": "Reject evenly spaced poles, smooth uninterrupted trunks, repeated canopy stamps or landing edges indistinguishable from vegetation."}, "materials": {"component": "atmosphere", "observation": "The reference palette ranges from near-black ink to pale paper with slight chromatic bias. Fine mottling survives in the light areas; measured contrast is 67.6.", "implementation": "Convert reference values to neutral luminance rather than reproducing the tint. Layer translucent ink deposits, feathered edges, dry-brush gaps and a fine grayscale paper texture across the entire canvas.", "check": "Reject unequal RGB channels, flat digital fills, visibly tiled grain, crisp vector outlines or texture strong enough to obscure the figure."}, "lighting": {"component": "atmosphere", "observation": "Dark overhead foliage gives way to luminous fog. Distant silhouettes dissolve into the paper while the figure and platform retain dark contact edges.", "implementation": "Use depth-specific grayscale ranges and vertical wash masks. Keep distant culms pale, middle clumps moderately dark and near foliage nearly black. Fade lower stalks into mist without erasing landing surfaces.", "check": "Reject uniformly dark interiors, a solid gray fog overlay that flattens depth, or a player silhouette lost against the forest."}, "technique": {"component": "forest", "observation": "Soft bleeding vertical strokes coexist with sharp little ink accents and scattered marks. Edge density of 0.1499 suggests selective detail rather than uniform noise.", "implementation": "Paint seeded, overlapping irregular brush ribbons into cached canvas strips. Add narrow darker accents at joints and leaf tips, diffuse wash underpainting and sparse ink flecks.", "check": "Reject mechanically straight repeated strokes, hard geometric foliage, conspicuous cache seams or flickering procedural detail during movement."}}}, "approaches": [{"name": "Layered ink scroll", "tradeoff": "Seeded brushwork cached in bounded world strips preserves dense detail and stable grain at low redraw cost. Requires careful strip overlap and depth-specific composition.", "validation": "Inspect opening, threshold and deep-forest frames at desktop and phone sizes. Traverse both ways to detect seams, verify four distinct layer speeds and run all telemetry checks.", "scores": {"fidelity": 5, "performance": 5, "maintainability": 4, "delivery": 5}}, {"name": "Live brush field", "tradeoff": "Redraw individual bamboo segments, foliage and washes every frame for responsive vegetation. Dense translucent strokes increase mobile rendering cost and risk temporal shimmer.", "validation": "Compare stationary and moving frames for stable grain and recognizable nodes. Stress dense canopy traversal on a phone-sized canvas and verify jump timing under load.", "scores": {"fidelity": 4, "performance": 2, "maintainability": 3, "delivery": 3}}], "selected": "Layered ink scroll", "components": {"atmosphere": {"observation": "The anchor separates dark overhead ink, faint distant shapes and pale lower mist. The brief additionally requires a white exterior that gives way to an enveloping forest.", "implementation": "Use four cached depth planes moving at 0.14, 0.36, 0.68 and 1.12 times camera travel. Stage their forest boundaries so the canopy gradually closes overhead. Composite neutral paper grain last.", "check": "Reject if walking reveals a single sliding backdrop, abrupt forest transition, synchronized planes, colored pixels or no visible difference between distant and near ink.", "criterion": "Ink wash and fog separate foreground, middle distance and background."}, "figure": {"observation": "The anchor's small dark traveler reads through a forward-leaning pose, distinct head and trailing clothing against pale ground.", "implementation": "Draw a compact ink silhouette around 4\u20135% of viewport height with a brimmed head, tapered coat, separated legs and short trailing sash. Animate planted strides, anticipation, airborne tuck and landing compression.", "check": "Reject if the figure resembles a dot or stick, feet slide above terrain, jump pose is unchanged, or dark foliage hides the moving silhouette.", "criterion": "Readable pose, limbs and clothing silhouette at game scale."}, "forest": {"observation": "The canopy is a connected dark mass with irregular hanging leaves above many slender overlapping stalks. Explicit bamboo nodes and clumping are requirements from the brief.", "implementation": "Build seeded groves of three to nine tapered culms with varied lean and internode lengths. Paint paired node lips, occasional side branches and layered lance-shaped leaf fans. Leave narrow mist channels between clumps.", "check": "Reject bare poles, generic tree silhouettes, regular picket spacing, identical leaf fans or a canopy too sparse to establish the immense dark wall.", "criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes."}, "ground": {"observation": "The anchor uses a dark, narrow horizontal platform with broken underside marks and a pale reflected wash. The figure stands directly on its upper edge.", "implementation": "Align collision surfaces with rough ink-painted ledges, broken bamboo footbridges and low rises. Keep the opening run clear, then introduce reachable elevated paths with forgiving one-way landings and recovery ground. Add small contact shadows.", "check": "Reject floating feet, invisible collision edges, impossible jump gaps or an opening obstruction that prevents sustained rightward movement. Confirm a standing jump rises over 10 world units and returns.", "criterion": "Visible contact with traversable terrain and readable landing edges."}, "interface": {"observation": "The anchor places understated progress marks near the top and pale circular illustrated controls along the bottom. The objective and completion behavior are spec inferences.", "implementation": "Show a quiet title and device-specific start hint. Ask the player to gather five white paper cranes outlined in ink; display a crane icon and live count. Use arrow keys or A/D and Space, with illustrated holdable touch arrows and a jump button. Finish with a five-crane ink tableau and replay prompt.", "check": "Reject illegible hints, controls covering landings, missing touch feedback, ambiguous collectibles or absent completion. Verify click, tap, key and window.__umbral.start() begin play; confirm live telemetry, zero initial collected, five total and zero console errors.", "criterion": "Legible illustrated controls and localized hints appropriate for the input device."}}}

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
- build-restored: completed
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
- reviewer-tests: failed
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
- Output of reviewer-spec: runs/wo-gh-1/reviewer-spec.output.md
- Output of reviewer-tests: runs/wo-gh-1/reviewer-tests.output.md
- Output of reviewer-design: runs/wo-gh-1/reviewer-design.output.md
- Output of reviewer-ux: runs/wo-gh-1/reviewer-ux.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of reviewer-spec: runs/wo-gh-1/reviewer-spec.output.md
- Output of reviewer-tests: runs/wo-gh-1/reviewer-tests.output.md
- Output of reviewer-tests: runs/wo-gh-1/reviewer-tests.output.md

## Loopback feedback (attempt 2 of 3)

This is a re-review. The previous attempt was sent back by approver to builder. Judge the work as it is now, and check that each finding below is resolved; do not pass a finding that is still open.

Reason: R3: In index.html, onkeydown sets touch=false for every keypress, hiding the touch controls through ui(). The global pointer handler restores touch mode only before play starts. A player who uses a keyboard during a touch session cannot return to touch controls without reloading.; R5: In the failure state, draw() renders the figure at y=604 while tick() leaves window.__umbral.playerY above 740. The exposed position no longer represents the displayed figure.; R2 and R6 (S1–S5): The supplied evidence contains no rendered frame at 390 × 844 or executed browser-gate results. Source inspection confirms monochrome drawing instructions and four parallax rates, but cannot establish the required opening composition, ink quality, clean runtime load, sampled canvas values, or actual movement and jump behavior.; R3 and S6: The final walkway sections now share elevation 548 at x=1800, resolving the identified traversal discontinuity in the source. However, the builder reports no executed keyboard o

- R3: In index.html, onkeydown sets touch=false for every keypress, hiding the touch controls through ui(). The global pointer handler restores touch mode only before play starts. A player who uses a keyboard during a touch session cannot return to touch controls without reloading.
- R5: In the failure state, draw() renders the figure at y=604 while tick() leaves window.__umbral.playerY above 740. The exposed position no longer represents the displayed figure.
- R2 and R6 (S1–S5): The supplied evidence contains no rendered frame at 390 × 844 or executed browser-gate results. Source inspection confirms monochrome drawing instructions and four parallax rates, but cannot establish the required opening composition, ink quality, clean runtime load, sampled canvas values, or actual movement and jump behavior.
- R3 and S6: The final walkway sections now share elevation 548 at x=1800, resolving the identified traversal discontinuity in the source. However, the builder reports no executed keyboard or touch replay demonstrating collection of all five cranes, completion, and retry.
- S6 and the normal-entry journey in tests/wo-gh-1.spec.js call expectProgress(page) before starting play. That helper requires #objective-count to be visible, but index.html hides its parent #hud in the initial mode. Both supplied entry frames confirm that the counter is absent. These tests cannot pass against the supplied implementation. Check initial objective values through telemetry, then require visible HUD agreement after starting play.
- The recovery test checks only that recovered.goalCollected is positive and below the total. It never compares the recovered count with failed.goalCollected. The supplied evidence shows 1/5 before and after retry, but the test would accept an incorrect increase. Assert the expected collection at failure and preservation across retry.
- The normal-entry test replays only action.hold.keys, ignoring action.hold.touch in tests/wo-gh-1.journey.json. The narrow touch test exercises individual taps but not simultaneous movement and jumping, failure, retry or completion. The mobile captures show those outcomes, but the trace lists both input alternatives without identifying which was dispatched. Add a touch-only journey regression using supported simultaneous touch inputs and record the actual input modality.
- S1–S6 have named tests that read live telemetry, sample rendered canvas pixels or exercise browser controls. The shared setup requires a real HTTP response, a telemetry object, a start method and a nonempty canvas, so an empty implementation would not satisfy the suite. However, the reported pre-builder gate pass does not establish that these new Playwright tests ran or failed for the intended reason.
- The supplied checks-gate status reports a pass, but independent execution of npm --prefix tools/checks ci, node tools/checks/umbral_check.mjs and the ten supplied Playwright tests was unavailable. No reproducible full-suite result or pre-implementation red run was supplied. Resolve the identified assertion conflicts and provide actual execution results before a passing verdict.
- The opening landscape has a conspicuous straight vertical boundary between the white paper and the distant mountain wash at both viewport sizes. This breaks the design system's washed, broken-edge treatment.
- The first failed crossing awards a crane and displays 1/5 despite the figure falling beneath the destination platform. The failure and recovery frames need progress feedback that corresponds to the visible collection action.
- The active rightward touch control exposes a square grey background around its circular outline, unlike the other controls and the reference.
- The desktop failure and completion messages introduce an oversized, uniformly white horizontal glow that obscures the bamboo texture and weakens the continuity of the ink painting.
- Composition and hierarchy — opening: the scale relationship between the figure and bamboo is convincing, but the abrupt vertical mountain boundary is visible immediately beside the title area at both widths. The reference transitions from paper to distant landscape through irregular, receding washes. Remove the rectangular seam without sacrificing the broad white opening.
- Visual consistency — touch movement: in the right frame of 390x844-changed-pair.png and the left frame of 390x844-failure-pair.png, holding right produces a square grey highlight behind the circular button. Confine pressed feedback to the circular control, including the browser's touch-highlight treatment, and recapture the held state.
- Detail and interaction continuity — first fall: both failure pairs show the figure beneath the platform while the counter has advanced to 1/5. The desktop frame also shows that the first platform's crane is gone. The recovery pair then retains that count. Align the collection region with the visible crane so the artwork clearly communicates why the count changed.
- Lighting and texture — desktop failure, recovery and completion: the radial background behind the state message stretches across much of the viewport as a bright horizontal band, unlike the reference's textured atmospheric fog. Constrain the wash to the message's content, soften its opacity and retain underlying grain and bamboo detail. Keep the readable text and clear landing area.
- The forest interiors successfully establish a dark canopy, differentiated bamboo values, visible node rings and an isolated black silhouette. The completion tableau also gives a clear visual correspondence between the five crane icons and the 5/5 counter. These strengths should be preserved during revision.
- The supplied captures and trace were inspected alongside index.html. Independent real-time playback was unavailable, so the review does not claim verification of intermediate animation frames or input timing beyond the supplied evidence.
- Broken brush edges and fog separation: index.html plate() begins both distant mountain polygons at W*.38 with a straight vertical edge. This produces a visible rectangular cutoff in the opening at 390×844 and 1280×800. Feather the leading edge of the distant wash into the paper or construct an irregular contour that gradually enters the composition.

## Output contract

Your complete answer is exactly one review JSON object written to runs/wo-gh-1/reviewer-architecture.review.json. The free output transcript stays as provenance and is never parsed for a review.
