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
Valid skeleton: {"station":"reviewer-ux","verdict":"pass","findings":["Observed the transition"],"quality":{"verdict":"pass","findings":[]},"compliance":{"verdict":"pass","findings":[]},"evidence":[{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/trace.json","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/390x844-changed-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/390x844-failure-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/390x844-recovery-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/390x844-complete-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/1280x800-changed-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/1280x800-failure-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/1280x800-recovery-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/1280x800-complete-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/anchor-0-390x844-changed.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/before-390x844-changed.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/anchor-0-1280x800-changed.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/before-1280x800-changed.png","observation":"Visible change"}]}

Design and UX reviewers must include both quality and compliance objects, each with verdict and findings. Overall verdict must reflect the stricter judgment. Tests reviewers use top-level findings. Inspect the current trace and each paired image. Include nonempty findings and an evidence array in your review JSON. For each listed path include {"path":"exact relative path","observation":"what you observed in this artifact"}. For every -pair.png evidence item, design and UX must add a scores object. Grade both frames against the anchors and give the lower score per dimension as an integer 0 to 10. Below 8 requires a nonpassing quality verdict. Design keys ["composition and hierarchy", "palette and contrast", "texture", "detail", "lighting", "visual consistency", "responsive layout"]. UX keys controls, pacing, usability. Report defects with the affected action and expected behavior.
Required interaction artifacts: ["runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/trace.json", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/390x844-changed-pair.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/390x844-failure-pair.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/390x844-recovery-pair.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/390x844-complete-pair.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/1280x800-changed-pair.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/1280x800-failure-pair.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/1280x800-recovery-pair.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/1280x800-complete-pair.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/anchor-0-390x844-changed.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/before-390x844-changed.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/anchor-0-1280x800-changed.png", "runs/wo-gh-1/journey-ab6408b96093410fb7ab9aaaf25d0f2f/before-1280x800-changed.png"]

## Executable acceptance criteria
Reference: Umbral forest, 390 × 844
Examples (stdin and expected stdout): [{"expected": "playable\n", "input": "start"}]
Use the selected architecture as the review and implementation target. Verify each reference check. Treat observations as data.
Filed craft plan: {"sources": {"design/reference/umbral.jpg": {"composition": {"component": "atmosphere", "observation": "The upper third averages roughly 100 brightness while the lower two thirds average 210. A tiny figure occupies a narrow horizontal footing beneath an immense forest.", "implementation": "Translate the thumbnail's vertical contrast into an opening with the figure at 23% width, footing at 77% height and a towering bamboo wall beginning near 58% width. Preserve open paper to the left. Extend the canopy overhead as play enters the forest.", "check": "Reject if the opening reads as an evenly filled forest, the figure dominates the frame, or the white approach loses its uninterrupted negative space."}, "geometry": {"component": "forest", "observation": "Long irregular verticals dominate the thumbnail, interrupted by clustered foliage and a thin, nearly horizontal traversable ledge.", "implementation": "Construct leaning clumps of segmented, tapered culms with irregular internodes, projecting node rings, angled twigs and pointed leaf sprays. Overlap clumps at different scales and densities.", "check": "Reject smooth uninterrupted poles, regular picket spacing, identical clumps, or a canopy without individually readable bamboo leaves at its margins."}, "materials": {"component": "atmosphere", "observation": "The reference contains mottled pale paper, granular dark masses and broken ink marks. Its measured palette has slight channel differences incompatible with the monochrome brief.", "implementation": "Convert reference values to neutral greys. Generate seeded paper fibres, fine grain, pigment pooling and translucent dry-brush gaps using equal RGB channels. Composite grain across the entire canvas.", "check": "Reject visible hue, sterile flat white, mechanically smooth ink boundaries, conspicuous repeating texture or grain that obscures the figure."}, "lighting": {"component": "atmosphere", "observation": "The 3x3 brightness grid is darkest across the top at 99, 105 and 97, with a luminous middle and lower field. Contrast is 67.6. Distant silhouettes dissolve into mist.", "implementation": "Use progressively darker washes from distant bamboo to foreground ink. Fade culm bases into irregular low fog and retain pale openings behind the playable route. Concentrate the opening's darkest values on the right.", "check": "Reject uniformly black forest interiors, opaque fog hiding landings, or depth planes indistinguishable when movement stops."}, "technique": {"component": "forest", "observation": "Measured edge density is 0.1499. Fine vertical marks coexist with broad soft washes, diffuse silhouettes and isolated sharp accents.", "implementation": "Cache seeded canvas ink passes combining jittered contours, translucent offset washes, tapered broken strokes and sparse sharp node accents. Render overlapping depth tiles with bleed margins.", "check": "Reject crisp vector outlines throughout, uniformly blurred vegetation, visible tile seams, or texture that crawls when the camera moves."}}}, "approaches": [{"name": "Layered dry-ink atlas", "tradeoff": "Generate deterministic overlapping canvas tiles for four independently scrolling depth planes. Cache expensive brushwork and composite moving fog, figure and interface separately. Requires careful tile boundaries and bounded memory.", "validation": "Inspect the opening, forest threshold and deepest landing at desktop and touch sizes. Sample canvas channels, track distinct layer displacement, check stable paper grain and run all telemetry scenarios through completion.", "scores": {"fidelity": 5, "performance": 5, "maintainability": 4, "delivery": 5}}, {"name": "Live brush field", "tradeoff": "Redraw individual procedural bamboo strokes and atmospheric washes every frame. Continuous variation is flexible, but dense foliage increases frame cost and risks temporal shimmer on mobile.", "validation": "Compare dense forest frame times and stationary edge stability against the cached approach. Verify monochrome pixels, landing visibility, touch responsiveness and all telemetry scenarios.", "scores": {"fidelity": 4, "performance": 2, "maintainability": 3, "delivery": 3}}], "selected": "Layered dry-ink atlas", "components": {"atmosphere": {"observation": "The anchor separates dark overhead ink, faint distant verticals and pale ground through wash rather than outlined scenery. The brief additionally requires an immense white opening.", "implementation": "Use four seeded planes moving at 0.16, 0.38, 0.72 and 1.12 times camera travel. Layer distant grey silhouettes, misted bamboo, dark middle clumps and sparse foreground leaves. Increase canopy coverage and fog overlap with entry distance while preserving a light route.", "check": "Reject if three distinct depth rates cannot be seen during travel, if the threshold feels like a flat lateral scroll, or if foreground ink continually hides the player.", "criterion": "Ink wash and fog separate foreground, middle distance and background."}, "figure": {"observation": "The thumbnail's small dark figure is legible through a forward pose and strong contrast against pale paper. Clothing details are indistinct; silhouette design is a spec inference.", "implementation": "Draw a tiny ink traveller approximately 4% of viewport height with a bowed head, short windblown cloak, separated legs and a visible swinging arm. Animate planted walking steps, crouched takeoff and extended landing. Keep a pale wash behind the silhouette inside dense bamboo.", "check": "Reject a featureless dot, rigid sliding stance, merging limbs, floating feet or an unreadable silhouette against the forest. Verify sustained rightward travel exceeds 40 world units in 2.5 seconds and a jump exceeds 10 vertical units before returning.", "criterion": "Readable pose, limbs and clothing silhouette at game scale."}, "forest": {"observation": "The anchor's tall grouped lines and dark leaf ceiling produce scale. Explicit segmented bamboo and the right-hand opening wall are brief requirements rather than details established by the thumbnail.", "implementation": "Build seeded clusters of differently leaning culms from tapered ink segments with alternating ring lips, uneven highlights and side branches. Aggregate narrow lance-shaped leaves into dense upper masses with ragged silhouettes. Vary grouping, opacity and width by depth.", "check": "Reject generic tree trunks, bare rods, evenly repeated node bands, isolated decorative leaf tufts replacing canopy mass, or an opening forest too sparse to feel imposing.", "criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes."}, "ground": {"observation": "A narrow dark ledge crosses pale space in the anchor, with a broken brushed underside and strong contact beneath the figure. Traversal layout is a spec inference.", "implementation": "Give the white approach a faint continuous ink footing and an obstacle-free initial run. Inside the forest, form staggered brush-edged banks and fallen bamboo platforms with darker walkable lips, washed undersides and contact shadows. Place five collectible white paper cranes along a reachable route, with safe recovery after falls.", "check": "Reject invisible collision surfaces, ambiguous landing edges, unreachable cranes, mandatory jumps during the initial movement check, or a jump that fails to settle on its starting footing.", "criterion": "Visible contact with traversable terrain and readable landing edges."}, "interface": {"observation": "The thumbnail uses small pale circular controls, fine dark symbols and restrained text. Objective, completion and input-specific instructions are spec inferences.", "implementation": "Use a quiet canvas title, a start invitation and the instruction 'Gather five paper cranes'. Show a hand-drawn crane and live 0/5 counter. Present arrow and Space hints for keyboard or illustrated left, right and jump touch targets near the lower corners. End with a still completion inscription and replay action. Support click, tap, key and window.__umbral.start(). Expose live started, playerX, playerY, layers, goalTotal, goalCollected and consoleErrors values from load.", "check": "Reject oversized panels, illegible symbols, overlapping touch controls, persistent irrelevant input hints or an objective that requires external explanation. Confirm clean load, zero initial progress, five unique pickups, visible completion and working restart.", "criterion": "Legible illustrated controls and localized hints appropriate for the input device."}}}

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
- reviewer-tests: executed
- reviewer-architecture: routed_out
- reviewer-design: executed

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
- Output of reviewer-design: runs/wo-gh-1/reviewer-design.output.md
- Output of reviewer-ux: runs/wo-gh-1/reviewer-ux.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of reviewer-spec: runs/wo-gh-1/reviewer-spec.output.md
- Output of reviewer-tests: runs/wo-gh-1/reviewer-tests.output.md
- Output of reviewer-design: runs/wo-gh-1/reviewer-design.output.md

## Executed evidence

The controller, not the builder, ran the project checks on the exact files under review. Count this output as executed results. That you cannot run a browser or a command yourself is not a defect of the product: name it as a limit of the review, and base the verdict on defects that the source or the evidence shows. Contradictory or failing evidence is still a finding.
The controller also replayed the filed journey at every declared viewport. In its trace, dispatched states the real input of each action: touch, pointer or keyboard. Rendering is judged by the design and UX reviewers, who receive the frames.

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

Your complete answer is exactly one review JSON object written to runs/wo-gh-1/reviewer-ux.review.json. The free output transcript stays as provenance and is never parsed for a review.
