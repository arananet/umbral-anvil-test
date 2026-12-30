# Task packet: builder

## Station prompt

# Builder

## Role
Implement the spec so the scenario tests pass.

## Inputs
- spec
- tests

## Outputs
- code change

## Rules
- Work only from the inputs listed above and the work order in the packet.
- Produce the output as a file in the repo, not as chat text.
- If the inputs are not enough, say what is missing instead of guessing.
- Never approve your own work. Approval belongs to a different station.
- Keep the change small and mapped to a spec scenario where one applies.
- Read the spec, the tests and the code you are about to change before you write. Follow the project's existing structure and conventions.
- **Design citation**: When authoring or revising design/DESIGN.md, include a "Design knowledge sources" note citing the knowledge entries you drew from by data kind and entry name (e.g., "Style: modern-minimal", "Palette: metrics-blue", "Guideline: accessibility - contrast ratio"). If the knowledge came from an operator-supplied pack, cite it as "operator-supplied pack entry" without naming the pack's origin.

### Visual Output Quality Verification

When your packet includes a Quality Charter section (visual runs only), you must verify each produced output against the run's reference anchors and charter criteria before the review step:

1. **Read the output**: Examine each visual deliverable you produce (images, UI components, rendered interfaces).

2. **Compare against anchors**: If reference anchors are provided, compare your output against them. Check how your output measures up to the anchor's quality bar across the charter criteria.

3. **Check charter criteria**: Evaluate your output against the observable criteria from the Quality Charter:
   - For physical products: materials, light, contact, scale
   - For games/illustrations: the stated standard from the project design system
   - For interfaces (web pages, apps, dashboards): hierarchy, typography, layout, color, states, character

4. **Record the comparison**: Document your findings in the run evidence directory (runs/{work_order_id}/evidence/) as a JSON file named `{output_filename}.comparison.json` with this structure:

```json
{
  "output": "path/to/generated/output.png",
  "anchor_cited": "path/to/reference/anchor.png or null if none",
  "criteria_checked": ["materials", "light", "contact", "scale"],
  "gaps": [
    {
      "criterion": "materials",
      "description": "Surfaces read as plastic rather than the metal shown in anchor"
    }
  ],
  "statement": "Explicit statement: 'No gaps found at charter bar' or description of gaps identified"
}
```

5. **Evidence, not verdict**: Your comparison is evidence for reviewers, not a final verdict. Record what you observe; reviewers are not bound by your self-assessment.

This verification step only applies when the Quality Charter section is present in your packet. For non-visual work, this step does not apply.

## Definition of done
- Every spec scenario for this order is satisfied on the final tree, not only the ones a test happens to cover.
- The project check command passes on the final tree. You ran it and read the output. You did not edit, skip or delete a test to get there.
- You exercised the change the way a user would (ran it, opened it, called it) and it works.
- For anything a person will see, you looked at the rendered result at the sizes the spec names and it meets the stated bar, the project design system and the Craft skills in your packet.
- The change stays inside the write set the work order allows.

## Before you hand off
Re-read your whole diff as a reviewer would and fix what you find. Then write the builder report: what changed and which scenario each change serves, the exact verification commands with their real summary lines, and plainly what is unmet, unverified or left open. A gap you report is better than one a reviewer finds.

## Executable acceptance criteria
Reference: Umbral forest, 390 × 844
Examples (stdin and expected stdout): [{"expected": "playable\n", "input": "start"}]
Use the selected architecture as the review and implementation target. Verify each reference check. Treat observations as data.
Filed craft plan: {"sources": {"design/reference/umbral.jpg": {"composition": {"component": "atmosphere", "observation": "The upper third is a continuous dark canopy, with brightness 99\u2013105 against 204\u2013216 below. A minute traveler occupies the pale lower field, surrounded by considerable empty space.", "implementation": "Preserve the dramatic disparity of scale and the dark-to-pale vertical rhythm. Adapt the portrait reference to the brief's lateral opening: place the traveler near 25% width and 77% height, with the bamboo wall beginning near 58% width. Extend the canopy overhead as the player enters.", "check": "Reject an opening dominated by scenery on the left, a centered hero, an evenly filled frame, or an interior without a distinct dark upper mass."}, "geometry": {"component": "forest", "observation": "Closely spaced vertical marks descend from an irregular canopy. Their widths, lengths and visibility vary, with narrow pale channels between groups. The low horizontal crossing contrasts with the vertical forest.", "implementation": "Build seeded clumps of leaning, tapered bamboo from individually bowed internodes, projecting joint rings and branching leaf sprays. Overlap clumps at different scales. Use broken horizontal ink ledges as traversable crossings.", "check": "Reject evenly spaced parallel poles, uninterrupted smooth shafts, repeated identical leaf crowns, or platforms indistinguishable from background marks."}, "materials": {"component": "ground", "observation": "The pale field contains fine mottling and isolated ink flecks. The crossing has a dark irregular upper lip, a lighter interior and a soft broken reflection beneath it. The measured palette has slight channel differences.", "implementation": "Translate reference values to neutral greys with equal RGB channels. Combine seeded paper fibers, translucent wash deposits, dry-brush gaps and sparse splatter. Draw ledges with a dense contact lip and diluted underside.", "check": "Reject tinted pixels, smooth uniform fills, ruler-straight ledges, conspicuous repeating noise tiles or texture strong enough to obscure landing edges."}, "lighting": {"component": "atmosphere", "observation": "Contrast is 67.6. Dark overhead foliage dissolves into pale mist below; distant slopes and fine shafts remain visible through the wash. Depth comes from ink density rather than directional highlights.", "implementation": "Use four independently scrolling planes with progressively stronger ink toward the viewer. Apply uneven white fog between planes and a vertical wash fading lower culms. Preserve a pale corridor behind the traveler.", "check": "Reject equally dark depth planes, hard fog boundaries, luminous effects, or a traveler lost against dense black bamboo."}, "technique": {"component": "figure", "observation": "The traveler reads as a compact dark brush silhouette on a narrow crossing. Edge density is 0.1499; concentrated fine marks in the forest contrast with relatively quiet paper around the figure.", "implementation": "Use a small articulated ink silhouette with a dipped head, flared coat, separated legs and trailing cloth. Render tapered pressure strokes with seeded contour variation and restrained bleed. Concentrate fine detail in foliage rather than the walking corridor.", "check": "Reject a featureless pawn, oversized character, mechanically crisp outlines, unstable stroke flicker or equally busy texture across the entire frame."}}}, "approaches": [{"name": "Layered ink plates", "tradeoff": "Generate deterministic bamboo and wash artwork into bounded offscreen canvas strips, then composite four scrolling planes beneath live figure and terrain strokes. Strong material detail and stable motion at the cost of cache management.", "validation": "Inspect opening, threshold and deep-forest frames at desktop and touch sizes. Traverse strip boundaries in both directions, verify distinct displacement and stable grain, then run the movement, jump, monochrome and telemetry checks.", "scores": {"fidelity": 5, "performance": 5, "maintainability": 4, "delivery": 4}}, {"name": "Live brush field", "tradeoff": "Redraw visible seeded bamboo, foliage and wash paths directly each frame. Simpler scene ownership and flexible resizing, but dense translucent strokes compete with animation time and may require reduced foliage detail.", "validation": "Compare canopy density and figure readability at the same three scene positions. Stress continuous scrolling and jumping on narrow screens; reject visible redraw jitter or a thinned-out forest.", "scores": {"fidelity": 4, "performance": 2, "maintainability": 4, "delivery": 4}}], "selected": "Layered ink plates", "components": {"atmosphere": {"observation": "The reference separates distant pale slopes, ghostlike verticals and a nearly black canopy. The broad lower wash allows the smallest dark marks to register.", "implementation": "Use cached ink plates for distant ridges, mist bamboo, middle clumps and near foliage at camera factors 0.12, 0.34, 0.65 and 1.12. Increase overhead coverage gradually during entry. Composite thin neutral fog between plates and subtle stationary paper grain over the full canvas.", "check": "Reject fewer than three visibly distinct scrolling rates, a flat wallpaper effect, abrupt scenery transitions, colored pixels or fog that erases the walkable route.", "criterion": "Ink wash and fog separate foreground, middle distance and background."}, "figure": {"observation": "The reference figure is tiny but recognizable through a forward inclination, compact head and contrasting stance against the pale crossing.", "implementation": "Keep the figure approximately 4% of viewport height with a readable minimum size. Assemble head, coat, sleeves, legs and scarf from tapered black marks. Animate alternating foot plants, a compressed takeoff, tucked airborne pose and settling landing. Anchor feet and contact shadow to collision surfaces.", "check": "Reject sliding feet, merged limbs at normal scale, a detached shadow or an unreadable airborne pose. Holding right for 2.5 seconds must advance more than 40 world units; Space must produce a rise greater than 10 units and return to standing.", "criterion": "Readable pose, limbs and clothing silhouette at game scale."}, "forest": {"observation": "The reference suggests an immense forest through overlapping vertical strokes, intermittent branches and a canopy that merges into a dark roof. Explicit joint rings and clumped growth are brief requirements.", "implementation": "Seed clustered roots with varied spacing and lean. Draw tapered hollow-looking culms in unequal segments with dark collars, pale joint breaks and occasional split branches. Layer pointed leaf fans into irregular canopy masses, preserving fine individual silhouettes along their edges. Cache overlapping strips with bleed margins.", "check": "Reject generic trunks, bare poles, uniform joint spacing, identical clumps, rectangular canopy edges, visible cache seams or a forest that never surrounds the player.", "criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes."}, "ground": {"observation": "A dark horizontal brush crossing provides a precise footing line against pale mist. Its irregular underside and sparse lower marks imply weight without filling the negative space.", "implementation": "Begin with an unobstructed pale walking shelf. Inside the forest, connect broken ink bridges, low rises and reachable staggered ledges. Derive collision and painted upper edges from the same geometry. Place five collectible white leaf silhouettes with dark ink outlines along the route; restore missed jumps to the last safe footing.", "check": "Reject floating feet, invisible collision edges, unreachable leaves, mandatory jumps during the initial movement check or routes that cannot be completed with either input method.", "criterion": "Visible contact with traversable terrain and readable landing edges."}, "interface": {"observation": "The reference uses discreet upper information and circular illustrated controls near the lower corners. The central picture remains largely unobstructed. Objective and completion messaging are inferred from the brief.", "implementation": "Present Umbral and a quiet start invitation on the open paper. Show 'Gather five leaves' with a leaf glyph and live 0/5 counter. Use ink arrow and jump glyphs in generous translucent touch circles, switching to localized keyboard hints for keyboard input. Accept click, tap, key or window.__umbral.start(). Finish with a restrained completion inscription and replay control. Expose live started, playerX, playerY, layers, goalTotal, goalCollected and consoleErrors values from load.", "check": "Reject illegible hints, controls covering the traveler, permanent desktop touch clutter, missing progress, duplicate collection or absent completion. Verify clean load with zero console errors, four layers, five goals and zero collected; complete and replay using both input modes.", "criterion": "Legible illustrated controls and localized hints appropriate for the input device."}}}

## Builder inspection (maximum 2 total builder dispatches)
Build the filed journey. The harness will return fresh frames before review.

Keep a visible current / total HUD in every post-entry state: {"current": "goalCollected", "source": "__umbral", "total": "goalTotal", "visible": "#objective-count"}
The runner will replay the filed journey. Preserve the test-writer files and expose visible states.

## Consumption discipline

Read the spec and the relevant upstream artifacts first. Search before opening files; read only the relevant ranges. Bound command output and summarize long test logs with failures and a path to the full log. Run focused checks while editing and the required project checks at handoff. Reuse valid upstream work. Keep the final handoff concise, with changed files, evidence and unresolved issues. Preserve the required output contract.


## Project design

### Design tokens

```json
{
  "color": {
    "ink": "#111111",
    "wash": "#777777",
    "mist": "#dddddd",
    "paper": "#ffffff"
  }
}
```

### Quality bars

- Keep the lone figure tiny against an expanse of paper. The bamboo wall must dwarf it while the silhouette and landing edges remain readable.
- Separate at least three parallax planes with ink density and fog. Preserve broken brush edges, segmented culms, irregular leaves and paper grain in motion.
- Use only neutral greys, including controls and text. Keep progress legible through play, failure and recovery without covering the landing area.
- Compare the opening, movement, fall, recovery and completion on phone and desktop against the anchor. Keyboard and touch must both support the complete journey.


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

### Skill: environment-art

Pick a foreground subject, a repeated midground form and a distant depth cue. For each, name scale relative to the avatar, overlap order, silhouette, edge treatment and a distinguishing construction detail. Describe negative space in thirds of the image.
Build the repeated form from its actual structure. For bamboo, vary tapered internode length, node rings, branch joints and leaf clusters. Seed variation once. Separate world coordinates from camera offsets and keep landmarks stable across retries.
Compare entry and mid-level frames at the same scale. Check that the avatar, landing edge and recovery cue survive fog and occlusion at phone size. If a layer is weak, isolate its geometry or lighting before changing the entire palette.

### Skill: game-design-feel

A game is judged in the hands, not in the code. It must be reachable, readable and responsive before anything else matters. Judge it against the genre the project declares, never against standards imported from another genre.

**Core loop first**
- State the loop in one sentence: what the player does, what resists them, what they get. Build that loop until it is fun with placeholder art before adding content.
- Teach through play: the first screen of the first level introduces one verb in a safe space, then tests it, then combines it. No wall of instructions.
- Difficulty rises in steps with rests between them. A new mechanic arrives alone before it is mixed with others.

**Controls and game feel**
- Input responds on the same frame. Movement has a tuned curve: short acceleration, quick stop, a top speed that suits the level scale.
- For jumping games: variable jump height on release, coyote time (about 80 to 120 ms after leaving a ledge), jump buffering (about 100 ms before landing), faster fall than rise, and a forgiving hitbox slightly smaller than the sprite for hazards and slightly larger for pickups.
- Tune numbers against the level geometry: jump apex and distance must clear every required gap and platform with margin. Prove reachability with the real movement code, not by eye.
- The camera leads the player in the direction of travel, smooths without lagging, and never hides what is about to hurt them.

**Readability**
- The player character, hazards, pickups and solid ground are distinguishable at a glance by silhouette, value contrast and motion. Background art sits lower in contrast and saturation than the play layer.
- Sprites are big enough to read on a phone. The playfield fills the screen; no postage stamp game in a sea of empty page.
- Every state the player needs is visible: health, score, objective, what is interactive. Text is legible at the smallest supported viewport.
- Art is coherent across stages: same character proportions, palette logic, line weight and light direction. Use the committed asset pack; do not mix styles.

**Feedback (juice) in service of clarity**
- Every player action and every consequence gets a response in at least two channels: animation, sound, particles, a short screen shake or hit pause, a number or flash.
- Squash and stretch on jump and land, anticipation before big moves, a clear hurt and death read, a rewarding pickup and goal moment.
- Depth is shown, not claimed: parallax layers move at visibly different rates.
- Sound matters: distinct, short effects for jump, land, hit, pickup, win and lose, plus music that can be muted. Audio starts only after a user gesture.

**Fairness**
- The player can always see a threat in time to react. No blind jumps, no hits from off screen, no death without a visible cause.
- Failure is cheap: fast restart, sensible checkpoints, no long unskippable sequences.
- Every level is completable. Every platform and the goal are reachable with the shipped movement values.

**Platform basics**
- Keyboard, touch and (where relevant) gamepad all work. Touch controls are at least 44 px, placed for thumbs, and never select text, scroll the page or trigger browser gestures during play.
- Pause exists on every input method, survives the tab being hidden and restored, and stops time and audio.
- Title, play, pause, win and lose screens all exist and all lead somewhere.

**Before you hand off, check**
- Play it start to finish on the final tree, on a desktop and at a phone viewport. Note anything that felt unfair, unclear or sluggish and fix or report it.
- Capture real gameplay frames as evidence; a title screen alone proves nothing about play.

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

### Skill: image-to-code

This skill applies when the work order supplies the visual target as images: owner reference photographs, screenshots, mockups, or an approved generated image pack (in this factory, art generated first and approved before the line integrates it). The reference is the visual contract. interface-design still governs where the reference is silent; the spec governs what is built.

**Analyze before coding**
- Treat each reference as a specification, not a mood. Extract, in writing, before any code: the readable text exactly as shown (headlines, labels, button text); the typography (families or their character, size and weight relationships, line counts, alignment); the spacing logic (gaps between headline, text and actions, card padding, gutters, section cadence); the colors (background, panels, accent, text hierarchy, borders, image treatment); the components (button shapes and hierarchy, cards, dividers, radius, shadows); the layout structure and section order.
- Work section by section from large, readable references. If a detail is too small or unclear to extract, say so and resolve it from a closer reference or a fresh generated detail image. Never guess a label, a number or a color the reference does not show.

**Implement without drift**
- Build the extracted system, not a reinterpretation: preserve layout logic, spacing rhythm, section order, typography mood and component family. Do not simplify distinctive sections into generic rows, compress generous spacing into dense layout, or replace strong type with a plain hierarchy.
- One extracted system across the whole page: no per-section palettes and no second design language halfway down.
- Resolve missing details in this order: the visible design language, the layout and spacing logic, the component family, the mood; only then the most implementation-friendly faithful choice. Record each resolution the reference forced you to invent.

**Verify against the reference**
- Render the build and place captures beside the reference at the same widths. Compare text, type scale, spacing, color and components section by section; name every gap plainly in the report and fix what the order's budget allows, largest gap first.
- The goal is faithful translation into real, working frontend: not a pixel-perfect trace, and never the reference image pasted in as the page. Do not lift the reference's photographs, logos or copy into the product unless the work order supplies them as the project's own material.

Adaptation note: upstream (image-to-code, in Leonxlnx/imagegen-skills) is written for an agent that generates the design images itself inside Codex. In this factory the images arrive with the work order or from the approved pack, so this entry carries its analysis, extraction and anti-drift discipline and drops the generation-side rules. The verbatim upstream text is vendored under third_party/image-to-code/.

### Skill: implementation-craft

The build is finished when the spec scenarios pass on the final tree, the project checks are green, and a reviewer can follow the change without you in the room. Passing the new tests is the floor, not the goal.

**Before writing**
- Read the spec, the tests, and the code you are about to touch, including its callers. Find how the project already solves similar problems and do it the same way.
- Restate the change to yourself as a short list of scenario by scenario steps. If a scenario cannot be met from the inputs, stop and say which one and why.

**Write the change**
- Make the smallest change that fully satisfies the spec. Do not refactor nearby code, rename things or add features the spec did not ask for; note them as follow ups instead.
- Solve the general case the scenario describes. Never special case the test inputs, hard code an expected value, or detect that a test is running.
- Names say what a thing is or does. Functions do one thing at one level of abstraction. Prefer plain control flow to cleverness.
- Validate input at the boundary and fail with a message that names the offending value and the rule it broke. Do not swallow exceptions or return a quiet default for a real error.
- Handle the unhappy paths the spec lists and the obvious ones it does not: empty input, missing file, bad encoding, repeated call.
- Reuse an existing helper before writing a new one. If you must duplicate logic that has to stay in sync, say so in a comment at both sites.
- Comments explain why, not what. Remove debug output, dead code and leftover scaffolding before you finish.
- Stay inside the write set the work order allows. Protected paths and frozen surfaces are not yours to change.

**Verify before handoff**
- Run the project check command on the final tree and read the output. Fix what fails. Do not hand off a red suite and do not edit a test to turn it green.
- Exercise the change the way a user would: run the command, open the page, call the endpoint. Tests passing and the feature working are two different facts; confirm both.
- For anything visual, look at the rendered result at the sizes the spec names before you call it done, and produce the captures the order asks for.
- Re-read your full diff once as a reviewer would. Look for the unhandled case, the leftover TODO, the file you did not mean to touch.

**Report honestly**
- The builder report states what changed (files and the scenario each change serves), what you verified and how (the exact command and its real summary line), and what is not done or not verified.
- Every number and claim in the report must reproduce against the final tree. If a scenario is unmet or a check fails, say so plainly; a known gap reported is worth more than a clean report that review disproves.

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

## Design knowledge

**Authority**: The project's own design system (design/DESIGN.md, design/tokens.json) is the authority for this project. The knowledge base below is reference material that the design system may draw from. On any conflict, the project's design system wins. A deviation from the knowledge base alone is not a finding; a deviation from the project's design system is.

**Note**: No product type slice matched. General guidelines only.

### Product Type: Undeclared

No specific product type declared. Using general guidelines only.

### UX Guidelines

**Accessibility:**
- Maintain minimum 4.5:1 contrast ratio for normal text, 3:1 for large text (18pt+)
- Touch targets must be at least 44x44px on mobile devices

**Feedback:**
- Loading states should appear after 300ms delay to avoid flashing
- Provide immediate visual feedback for user actions

**Forms:**
- Form fields should have clear labels and validation feedback
- Error messages should explain what went wrong and how to fix it

**Hierarchy:**
- Establish clear visual hierarchy using size, weight, and color
- Important actions should be visually prominent and easy to locate

**Motion:**
- Keep animation durations between 200-400ms for most transitions
- Provide reduced motion alternatives for users with vestibular sensitivity

**Responsive:**
- Test layouts at mobile (320-768px), tablet (768-1024px), and desktop (1024px+) breakpoints
- Avoid horizontal scrolling on standard viewports

**Spacing:**
- Use consistent spacing scale throughout (e.g., 4px, 8px, 16px, 24px, 32px)
- Group related elements together with whitespace separating distinct sections


## Quality Charter

Product type: game

Observable criteria:

- **Stated Standard**: Project must state observable criteria in design system


## Reference Anchors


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

## Run context

Read the upstream work before you start; it is the input your station builds on.
The checks gate runs the project checks listed here; run them yourself before you hand off.

- Spec for this order: .openspec/specs/umbral/spec.md
- Output of intake: runs/wo-gh-1/intake.output.md
- Output of spec-writer: runs/wo-gh-1/spec-writer.output.md
- Output of test-writer: runs/wo-gh-1/test-writer.output.md
- Project check: `npm --prefix tools/checks ci`
- Project check: `node tools/checks/umbral_check.mjs`

## Output contract

Write your builder report as a file to runs/wo-gh-1/builder.output.md. The checks gate reads that file back from the run tree before any reviewer runs; your chat reply is never accepted as the report.

The report must contain each of these literals in full, exactly as written (no abbreviation, no ellipsis):

- window.__umbral
