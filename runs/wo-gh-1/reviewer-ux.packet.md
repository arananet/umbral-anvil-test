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
Valid skeleton: {"station":"reviewer-ux","verdict":"pass","findings":["Observed the transition"],"quality":{"verdict":"pass","findings":[]},"compliance":{"verdict":"pass","findings":[]},"evidence":[{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/trace.json","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/390x844-changed-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/390x844-failure-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/390x844-recovery-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/390x844-complete-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/1280x800-changed-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/1280x800-failure-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/1280x800-recovery-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/1280x800-complete-pair.png","observation":"Visible change","scores":{"controls":8,"pacing":8,"usability":8}},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/anchor-0-390x844-changed.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/before-390x844-changed.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/anchor-0-1280x800-changed.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/before-1280x800-changed.png","observation":"Visible change"}]}

Design and UX reviewers must include both quality and compliance objects, each with verdict and findings. Overall verdict must reflect the stricter judgment. Tests reviewers use top-level findings. Inspect the current trace and each paired image. Include nonempty findings and an evidence array in your review JSON. For each listed path include {"path":"exact relative path","observation":"what you observed in this artifact"}. For every -pair.png evidence item, design and UX must add a scores object. Grade both frames against the anchors and give the lower score per dimension as an integer 0 to 10. Below 8 requires a nonpassing quality verdict. Design keys ["composition and hierarchy", "palette and contrast", "texture", "detail", "lighting", "visual consistency", "responsive layout"]. UX keys controls, pacing, usability. Report defects with the affected action and expected behavior.
Required interaction artifacts: ["runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/trace.json", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/390x844-changed-pair.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/390x844-failure-pair.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/390x844-recovery-pair.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/390x844-complete-pair.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/1280x800-changed-pair.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/1280x800-failure-pair.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/1280x800-recovery-pair.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/1280x800-complete-pair.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/anchor-0-390x844-changed.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/before-390x844-changed.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/anchor-0-1280x800-changed.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/before-1280x800-changed.png"]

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
runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/trace.json
runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/390x844-changed-pair.png
runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/390x844-failure-pair.png
runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/390x844-recovery-pair.png
runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/390x844-complete-pair.png
runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/1280x800-changed-pair.png
runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/1280x800-failure-pair.png
runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/1280x800-recovery-pair.png
runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/1280x800-complete-pair.png
runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/anchor-0-390x844-changed.png
runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/before-390x844-changed.png
runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/anchor-0-1280x800-changed.png
runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/before-1280x800-changed.png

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
- Output of reviewer-tests: runs/wo-gh-1/reviewer-tests.output.md
- Output of reviewer-design: runs/wo-gh-1/reviewer-design.output.md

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

Your complete answer is exactly one review JSON object written to runs/wo-gh-1/reviewer-ux.review.json. The free output transcript stays as provenance and is never parsed for a review.
