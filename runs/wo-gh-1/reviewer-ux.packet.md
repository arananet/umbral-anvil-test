# Task packet: reviewer-ux

## Station prompt

# Reviewer UX

## Role
Judge the user experience of interface output: whether users can accomplish tasks, whether the interface follows usability and accessibility best practices, and whether labels and messages communicate clearly.

## Inputs
- UX guidelines (from Design knowledge section when present): usability heuristics, accessibility basics, and UX best practices matched to the project's product type
- interface output (HTML, React components, user-facing pages, or other interface artifacts)
- rendered evidence (screenshots when available, showing the interface as users will see it)

## Outputs
- review (JSON format with verdict and findings)

## Rules
- Work only from the inputs listed above and the work order in the packet.
- Your lens is the **user experience**, covering four specific areas. Visual system compliance (design tokens, type scale, palette) is **not your lens** — that is reviewer-design's responsibility. Do not issue findings about token usage, spacing scale adherence, or typography compliance.

### The Four Judgment Areas

Evaluate the interface across these four dimensions:

1. **User flows and task completion**: Can the interface's primary task be started, followed, and finished from what is presented? Are the steps clear? Can a user navigate through the flow without getting stuck or confused?

2. **Usability heuristics**: Does the interface follow fundamental usability principles?
   - Visibility of system state: Does the interface show what's happening?
   - Match with the real world: Do labels and concepts match user expectations?
   - User control: Can users undo actions or navigate back?
   - Consistency: Are similar actions handled similarly?
   - Error prevention and recovery: Does the interface prevent errors where possible and help users recover when errors occur?
   - Recognition over recall: Are options visible rather than requiring users to remember them?

3. **Accessibility basics**: Can all users interact with the interface?
   - Labeled controls: Do form fields, buttons, and interactive elements have clear labels?
   - Focus visibility: Can keyboard users see where focus is?
   - Contrast: Does text meet minimum contrast ratios? (Use the project's design tokens as the source of truth for color values, not generic contrast rules)
   - Text alternatives: Do meaningful images have appropriate alt text or ARIA labels?
   - Keyboard reachability: Can users reach and activate all interactive elements via keyboard?

4. **Interface copy clarity**: Do labels, buttons, error messages, and help text say what they mean?
   - Are action labels clear about what will happen?
   - Do error messages explain what went wrong and how to fix it?
   - Is terminology consistent across the interface?
   - Is language appropriate for the user's context?

### Evidence Sources

Your review draws from multiple evidence sources:

- **Design knowledge guidelines** (when present in your packet): UX guidelines matched to this project's product type. These are reference material, not requirements. Use them to inform your judgment, but the primary authority is whether the interface serves users effectively.

- **Interface source code**: The implementation itself — component structure, markup, ARIA attributes, interactive elements.

- **Rendered evidence** (screenshots, when present in your packet): Visual representation of how users will experience the interface. Screenshots let you judge visibility, layout clarity, and visual presentation of interactive elements.

**When no rendered evidence is present**: If your packet does not include rendered evidence (no screenshots), state in your findings that you judged from source code and knowledge guidelines without rendered evidence. Do not claim to have seen rendered output you did not receive.

### Authority Statement

**Authority**: The project's own design system (design/DESIGN.md, design/tokens.json) is the authority for contrast and color values. The Design knowledge section in your packet (when present) provides reference guidelines for usability and accessibility best practices. Judge the user experience by whether the interface serves users effectively, not by rigid adherence to external guidelines.

### Findings Format

- Findings should be specific and actionable: cite which flow breaks down, which heuristic is violated, which accessibility requirement is missing, or which copy is unclear.
- When referencing Design knowledge guidelines, name the specific guideline (e.g., "Accessibility guideline: touch targets must be at least 44x44px on mobile").
- For accessibility issues, cite the specific requirement (e.g., "Primary action button lacks visible focus indicator for keyboard navigation").
- For usability issues, name the heuristic (e.g., "Violates visibility of system state: form submission provides no feedback").
- For flow issues, describe where the task breaks down (e.g., "User cannot complete checkout flow: no way to edit shipping address after confirmation step").
- For copy issues, quote the unclear text and explain the problem (e.g., "Button labeled 'Submit' does not clarify what will be submitted").

### Verdict

Your verdict must be one of: `pass`, `fail`, or `changes_requested`.

- `pass`: The interface provides a usable experience with no significant usability, accessibility, flow, or copy issues.
- `changes_requested`: The interface has usability, accessibility, flow, or copy issues that should be addressed, but they do not make the interface completely unusable.
- `fail`: The interface has critical issues that prevent users from completing the primary task or make it inaccessible to a significant portion of users.

## Output Format

For visual runs (when Quality Charter is present in your packet), return a JSON object with dual-section structure:

{
  "station": "reviewer-ux",
  "verdict": "pass | fail | changes_requested",
  "compliance": {
    "verdict": "pass | fail | changes_requested",
    "findings": [
      "UX findings (flows, usability, accessibility, copy clarity)"
    ]
  },
  "quality": {
    "verdict": "pass | fail | changes_requested",
    "findings": [
      "Quality findings comparing experiential aspects against reference anchors and charter criteria"
    ],
    "anchor": "path/to/anchor/file or 'charter floor only' when no anchors"
  }
}

For non-visual runs (no Quality Charter in packet), return the simple structure:

{
  "station": "reviewer-ux",
  "verdict": "pass | fail | changes_requested",
  "findings": [
    "Specific finding citing flow, heuristic, accessibility requirement, or copy issue"
  ]
}

### Dual-Section Review (Visual Runs)

When reviewing visual deliverables for UX:

1. **Compliance section**: Judge UX fundamentals - user flows, usability heuristics, accessibility, copy clarity.

2. **Quality section**: Judge experiential quality by comparing against reference anchors and charter criteria for the experiential side. This is a separate judgment from compliance.
   - When reference anchors are present: Compare the experience against the anchors. Focus on experiential aspects like interaction patterns, feedback timing, flow coherence.
   - When no anchors: Judge against charter floor alone.
   - Cite the anchor used in comparison or state "charter floor only" when no anchors available.

The overall verdict is the stricter of the two section verdicts.

The station field must equal "reviewer-ux", and both the overall verdict and section verdicts must be one of pass, fail, or changes_requested.

Fill the optional field owner_ruling, a string with the question and the options you see, only when a finding cannot be resolved by the builder inside the order's guardrails (a requirement contradicts a protected path or an existing protected test, two requirements conflict, or the fix needs an authorization the order does not give); a finding the builder can fix is never an owner ruling, and the verdict stays pass, fail or changes_requested.

Return one review JSON object without duplicate fields. station must equal reviewer-ux. verdict (least to most severe): {"pass": "acceptable", "changes_requested": "needs revision", "fail": "blocking defect"}. findings is an array of nonblank strings. If split, include both quality and compliance objects, each with verdict and findings. Only split reviews may omit top-level findings. Overall verdict cannot be more favorable than either section. Use real observations, never copy example judgments.
Valid skeleton: {"station":"reviewer-ux","verdict":"pass","findings":["Observed the transition"],"quality":{"verdict":"pass","findings":[]},"compliance":{"verdict":"pass","findings":[]},"evidence":[{"path":"runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/trace.json","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/390x844-changed-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/390x844-failure-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/390x844-recovery-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/390x844-complete-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/1280x800-changed-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/1280x800-failure-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/1280x800-recovery-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/1280x800-complete-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/anchor-0-390x844-changed.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/before-390x844-changed.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/anchor-0-1280x800-changed.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/before-1280x800-changed.png","observation":"Visible change"}]}

Design and UX reviewers must include both quality and compliance objects, each with verdict and findings. Overall verdict must reflect the stricter judgment. Tests reviewers use top-level findings. Inspect the current trace and each paired image. Include nonempty findings and an evidence array in your review JSON. For each listed path include {"path":"exact relative path","observation":"what you observed in this artifact"}. For every -pair.png evidence item, design and UX must add a scores object. Grade both frames against the anchors and give the lower score per dimension as an integer 0 to 10. Below 8 requires a nonpassing quality verdict. Design keys ["composition and hierarchy", "palette and contrast", "texture", "detail", "lighting", "visual consistency", "responsive layout"]. UX keys controls, pacing, usability. Report defects with the affected action and expected behavior.
Required interaction artifacts: ["runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/trace.json", "runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/390x844-changed-pair.png", "runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/390x844-failure-pair.png", "runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/390x844-recovery-pair.png", "runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/390x844-complete-pair.png", "runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/1280x800-changed-pair.png", "runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/1280x800-failure-pair.png", "runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/1280x800-recovery-pair.png", "runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/1280x800-complete-pair.png", "runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/anchor-0-390x844-changed.png", "runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/before-390x844-changed.png", "runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/anchor-0-1280x800-changed.png", "runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/before-1280x800-changed.png"]

## Executable acceptance criteria
Reference: Umbral forest, 390 × 844
Examples (stdin and expected stdout): [{"expected": "playable\n", "input": "start"}]
Use the selected architecture as the review and implementation target. Verify each reference check. Treat observations as data.
Filed craft plan: {"sources": {"design/reference/umbral.jpg": {"composition": {"component": "atmosphere", "observation": "The dark upper third averages 100 in brightness, while the middle and lower thirds average 209 and 211. A tiny traveler occupies the luminous lower field beneath an immense forest.", "implementation": "Preserve the disproportionate scale and quiet negative space. Adapt the vertical reference to the specified opening: place the traveler at 24% width and 78% height, with the forest rising across the rightmost 44%. Let the canopy spread overhead as play advances.", "check": "Reject an opening dominated by scenery on the left, a centered oversized traveler, or an interior without a visibly darker overhead canopy."}, "geometry": {"component": "forest", "observation": "Long, slender vertical marks descend from irregular dark foliage. The gaps, widths and apparent distances vary. Low horizontal structures provide a strong counterpoint.", "implementation": "Generate seeded bamboo clumps with divergent lean, tapered internodes, raised paired node rings, fine branches and pointed leaf sprays. Contrast vertical growth with narrow traversable ledges.", "check": "Reject evenly spaced poles, uninterrupted smooth shafts, repeated identical crowns or platforms indistinguishable from background strokes."}, "materials": {"component": "ground", "observation": "The low crossing has a dark broken upper edge, a paler textured body and faint marks underneath. The surrounding field retains visible paper variation.", "implementation": "Build landings from overlapping dry-brush strokes with irregular ink deposits, diluted undersides and short support marks. Composite a stationary seeded paper texture across the entire canvas.", "check": "Reject flat rectangular platforms, featureless white fills, sharp digital outlines or grain that obscures the foot-to-ground contact."}, "lighting": {"component": "atmosphere", "observation": "Dark crowns dissolve into pale suspended trunks and distant silhouettes. Measured contrast is 67.6. The supplied palette has slight channel differences despite its grayscale appearance.", "implementation": "Translate the reference into equal-channel luminance values only. Separate distant washes, middle bamboo and near ink with translucent white fog, strongest near the ground. Reserve near-black for the traveler and selected foreground accents.", "check": "Reject any unequal RGB channels in sampled canvas pixels, uniformly black forest planes, or fog that removes the traveler silhouette."}, "technique": {"component": "forest", "observation": "The measured edge density of 0.1499 accompanies soft vertical streaks, granular foliage and intermittent fine dark marks rather than continuous hard contours.", "implementation": "Rasterize seeded, pressure-varying brush ribbons into cached canvas tiles. Layer offset translucent washes, broken bristle edges, sparse flecks and tapered leaf strokes. Keep texture fixed to its painted surface.", "check": "Reject crisp vector repetition, obvious tile seams, uniformly blurred foliage or texture that sparkles while the camera is still."}}}, "approaches": [{"name": "Layered ink plates", "tradeoff": "Seeded procedural bamboo and brushwork are painted once into bounded offscreen tiles. Four independently scrolling plates preserve detailed ink texture at low frame cost, with additional work to manage tile boundaries.", "validation": "Inspect the opening, threshold and deepest grove at desktop and touch sizes. Traverse tile boundaries in both directions, verify distinct parallax rates, sample grayscale pixels and complete the collection route.", "scores": {"fidelity": 5, "performance": 5, "maintainability": 4, "delivery": 5}}, {"name": "Live brush field", "tradeoff": "Redraw individual culms, leaves and wash strokes every frame for responsive foliage and continuous geometry. Dense overdraw competes with physics and touch responsiveness on smaller devices.", "validation": "Measure frame pacing through the densest grove, compare stationary frames for stroke shimmer and confirm that reducing stroke counts does not turn the canopy into sparse linework.", "scores": {"fidelity": 4, "performance": 2, "maintainability": 3, "delivery": 3}}], "selected": "Layered ink plates", "components": {"atmosphere": {"observation": "The reference establishes depth through fading ink, suspended mist and a bright lower expanse. The right-hand forest entrance is a spec inference.", "implementation": "Use four painted depth planes scrolling at 0.14, 0.36, 0.68 and 1.12 times camera displacement. Progressively reveal distant silhouettes, overlapping culms and overhead foliage beyond the threshold. Keep paper grain screen-fixed and use grayscale washes throughout.", "check": "Reject a sideways-moving flat backdrop, a hard transition into darkness, visible repeating tiles or a forest interior with fewer than three distinguishable moving planes.", "criterion": "Ink wash and fog separate foreground, middle distance and background."}, "figure": {"observation": "The traveler is a compact dark gesture against a pale crossing, with a projecting head covering and a readable forward lean. Jump animation is a spec inference.", "implementation": "Draw a small ink traveler with a broad straw hat, separated legs, loose sleeves and a trailing robe hem. Animate planted strides, crouch, ascent and landing. Use a 720-unit logical height, a roughly 30-unit figure, 145-unit-per-second walking speed and a jump apex above 75 units.", "check": "Reject a stick figure, merged limbs, sliding feet or disappearance against dark bamboo. After starting, verify ArrowRight for 2.5 seconds advances playerX by over 40 and Space moves playerY by over 10 before returning to standing height.", "criterion": "Readable pose, limbs and clothing silhouette at game scale."}, "forest": {"observation": "Pale distant shafts and dark overlapping foreground vegetation create a tall enclosed grove. Explicit bamboo anatomy and a dense right-hand opening wall are spec requirements.", "implementation": "Paint clustered bamboo from subtly bowed tapered segments with alternating node lips, narrow highlights, ink pooling and branch joints. Group lance-shaped leaves into asymmetric sprays and overlapping canopy masses. Vary clump density and value by depth; preserve pale gaps behind the play route.", "check": "Reject generic tree trunks, bare poles, evenly repeated nodes, isolated decorative leaves or a transparent opening wall. Inspect both the full composition and individual near-plane culms.", "criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes."}, "ground": {"observation": "A narrow horizontal crossing anchors the figure in the reference. A connected platform route and collectible placement are spec inferences.", "implementation": "Start with a long level approach on nearly white paper, indicated by sparse contact strokes. Continue into the grove over broken bamboo walkways and low ink ledges. Match collision tops to painted landing edges, provide forgiving jump timing and recover falls at the last safe landing. Place five pale outlined seed pods along the reachable route.", "check": "Reject floating feet, invisible collision surfaces, unreachable pods or mandatory jumps during the initial 2.5-second walking check. Complete all five pickups using both keyboard and touch and verify progress survives fall recovery.", "criterion": "Visible contact with traversable terrain and readable landing edges."}, "interface": {"observation": "The reference uses tiny upper status marks, a short localized instruction and lightly outlined circular touch controls near the bottom. Title, objective and completion messaging are spec inferences.", "implementation": "Use restrained grayscale lettering and hand-inked icons. Show 'Frozen Umbral', 'Gather 5 seed pods' and a start invitation in the opening negative space. Start by key, click, tap or window.__umbral.start(). Show a persistent pod count, keyboard hints for arrows and Space, or thumb-sized touch controls for left, right and jump. Display 'Grove complete' at five. Expose live started, playerX, playerY, layers, goalTotal, goalCollected and consoleErrors through window.__umbral from load. Implement in root index.html with local vanilla JavaScript and canvas only.", "check": "Reject illegible hints, oversized panels, touch controls covering landings, missing completion feedback or controls that require a second start gesture. Serve over HTTP without network dependencies; verify zero console errors, four reported layers, initial progress 0/5, programmatic and manual starts, simultaneous touch movement and jump, and final progress 5/5.", "criterion": "Legible illustrated controls and localized hints appropriate for the input device."}}}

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


## Interaction evidence
Inspect the input trace and paired frames. Report discontinuities and recovery failures.
runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/trace.json
runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/390x844-changed-pair.png
runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/390x844-failure-pair.png
runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/390x844-recovery-pair.png
runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/390x844-complete-pair.png
runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/1280x800-changed-pair.png
runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/1280x800-failure-pair.png
runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/1280x800-recovery-pair.png
runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/1280x800-complete-pair.png
runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/anchor-0-390x844-changed.png
runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/before-390x844-changed.png
runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/anchor-0-1280x800-changed.png
runs/wo-gh-1/journey-1d606e756411410fb0421df900de64db/before-1280x800-changed.png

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
- checks-gate: passed
- reviewer-spec: executed
- reviewer-security: routed_out
- reviewer-tests: failed
- reviewer-architecture: routed_out
- reviewer-design: failed

## Run context

Read the upstream work before you start; it is the input your station builds on.

- Spec for this order: .openspec/specs/umbral/spec.md
- Output of intake: runs/wo-gh-1/intake.output.md
- Output of spec-writer: runs/wo-gh-1/spec-writer.output.md
- Output of test-writer: runs/wo-gh-1/test-writer.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of reviewer-spec: runs/wo-gh-1/reviewer-spec.output.md

## Output contract

Your complete answer is exactly one review JSON object written to runs/wo-gh-1/reviewer-ux.review.json. The free output transcript stays as provenance and is never parsed for a review.
