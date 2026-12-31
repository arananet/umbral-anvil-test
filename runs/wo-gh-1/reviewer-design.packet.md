# Task packet: reviewer-design

## Station prompt

# Reviewer Design

## Role
Judge interface output against the project's own design system: its design tokens, component and layout rules, motion rules, and quality bars.

## Inputs
- design system (tokens, rules, quality bars from design/DESIGN.md and design/tokens.json)
- interface output (HTML, React components, CSS, user-facing pages, or other interface artifacts)

## Outputs
- review (JSON format with verdict and findings)

## Rules
- Work only from the inputs listed above and the work order in the packet.
- If the project has no design system (no design/DESIGN.md), your verdict MUST be `changes_requested` with a finding stating that no design system exists for the project.
- If the project has a design system, review the interface output against:
  - Design tokens: Are the correct colors, typography, spacing values being used?
  - Component and layout rules: Do components follow the documented patterns?
  - Motion rules: Does any animation or transition follow the motion guidelines?
  - Quality bars: Does the interface meet the stated quality bars for visual hierarchy, scale contrast, spacing rhythm, and responsive behavior?
- **Authority**: The project's own design system (design/DESIGN.md, design/tokens.json) is the authority for this project. The Design knowledge section in your packet (when present) is reference material that the design system may draw from. On any conflict between the project's design system and the knowledge base, the project's design system wins. A deviation from the knowledge base alone is never a finding; a deviation from the project's design system is.
- Focus on the design system the project has defined. Do not impose external design opinions or preferences that are not documented in the project's design system.
- A design token marked as "TODO" or placeholder means the project hasn't defined that value yet. Flag missing values as findings only if the interface output actually uses undefined tokens.
- Findings should be specific and actionable: cite which quality bar was violated, which token was used incorrectly, or which rule was not followed. When referencing the Design knowledge base in a finding or suggestion, name the specific knowledge entry (e.g., "metrics-blue palette", "data-dense style", "accessibility guideline for contrast").
- Your verdict must be one of: `pass`, `fail`, or `changes_requested`.
- Produce the output as a JSON object, not as chat text.

## Output Format

For visual runs (when Quality Charter is present in your packet), return a JSON object with dual-section structure:

{
  "station": "reviewer-design",
  "verdict": "pass | fail | changes_requested",
  "compliance": {
    "verdict": "pass | fail | changes_requested",
    "findings": [
      "Design system compliance findings (tokens, rules, component patterns)"
    ]
  },
  "quality": {
    "verdict": "pass | fail | changes_requested",
    "findings": [
      "Quality findings comparing output against reference anchors and charter criteria"
    ],
    "anchor": "path/to/anchor/file or 'charter floor only' when no anchors"
  }
}

For non-visual runs (no Quality Charter in packet), return the simple structure:

{
  "station": "reviewer-design",
  "verdict": "pass | fail | changes_requested",
  "findings": [
    "Specific finding with reference to design system rule or quality bar"
  ]
}

### Dual-Section Review (Visual Runs)

For visual runs:

1. **Compliance section**: Judge design system adherence - tokens, component patterns, layout rules, motion guidelines.

2. **Quality section**: Judge visual quality by comparing the output against reference anchors and charter criteria. This is a separate judgment from compliance.
   - When reference anchors are present: Compare the output against the anchors. Name gap categories from the charter criteria (materials, light, scale, contact for physical products; stated criteria for games/illustrations).
   - When no anchors: Judge against charter floor alone.
   - Cite the anchor used in comparison or state "charter floor only" when no anchors available.

The overall verdict is the stricter of the two section verdicts. An output can pass compliance but fail quality, and such a case must be reported as changes_requested or fail at the overall level.

**Same-Subject Identity Consistency (S7)**: When the work order declares an `identity_reference` for runs producing multiple related visual outputs, the quality section may extend beyond individual anchor evaluation to include same-subject identity consistency verification across deliverable outputs. Your packet will specify this requirement when applicable. You must verify that all outputs maintain identical subject identity traits enumerated in the work order (examples for physical products: finish, detail colors, mounting or attachment, proportions and markings; stated equivalents apply for other product types). Divergence in these traits constitutes a quality failure even when each output individually meets anchor criteria. Such failures must name the specific output and trait in your findings, with ruling and evidence recorded in the quality section. This verification is part of quality section judgment, not a separate verdict.

### Quality Criteria by Product Type

When judging quality section findings, name specific criteria gaps:

**Physical products**: materials, light, contact, scale
**Games/Illustrations**: Apply the project's stated standard from the design system

The station field must equal "reviewer-design", and both the overall verdict and section verdicts must be one of pass, fail, or changes_requested.

Fill the optional field owner_ruling, a string with the question and the options you see, only when a finding cannot be resolved by the builder inside the order's guardrails (a requirement contradicts a protected path or an existing protected test, two requirements conflict, or the fix needs an authorization the order does not give); a finding the builder can fix is never an owner ruling, and the verdict stays pass, fail or changes_requested.

## Examples

Example 1: No design system exists
- verdict: changes_requested
- finding: "No design system exists for this project. The project must define design/DESIGN.md and design/tokens.json before interface output can be reviewed against design standards."

Example 2: Interface violates quality bar
- verdict: changes_requested
- findings:
  * "Quality bar violation: Scale Contrast - The button text has only 2.8:1 contrast ratio against its background, failing the minimum 4.5:1 requirement stated in the quality bars."
  * "Token usage: The page uses hardcoded color '#FF5733' instead of the defined primary color token."

Example 3: Interface meets design system
- verdict: pass
- findings: (empty list)


<!-- source: design/DESIGN.md -->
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


## Spec

<!-- source: .openspec/specs/umbral/spec.md -->
# Umbral: a monochrome ink bamboo forest game

Status: filed (WO-1, repo and spec only, no implementation run yet)
Slug: umbral

## Roles
- implementer: builds the change described here
- reviewer: checks the change against this spec
- qa: checks the scenarios below with tests
- product_owner: owns the purpose and accepts the result

## Purpose

This repository is a disposable ANVIL consumer created for one experiment. The owner gave the same brief three ways: to a frontier model in one direct pass (which produced a complete game he judged a level above a hand built proof), to the operator by hand, and now to the ANVIL line running the same model, GPT-6.3 Astra, at every station. The line's artifact is compared side by side with the other two. The brief below is deliberately kept at brief level: elaborating it into a game is the line's job, exactly as it was the direct pass's job.

## The brief

Imagine a browser game with the aesthetic of a minimalist ink painting: a tiny lone figure stands on an immense white emptiness before a towering wall of bamboo, the forest rendered in black ink and greys on paper, dense and dark, the figure small enough to feel the silence. Black, white and greys only, no colour anywhere. Depth through parallax. A game, not a screensaver: the figure walks into the forest and plays there.

## Requirements

- R1, medium. One static site, entry index.html at the repository root, no build step, no runtime dependencies and no network resources at runtime. Vanilla JavaScript rendering the scene on canvas. Any sound is optional; if present it must be a committed local file or generated in code.
- R2, the aesthetic, which is the product. Strictly monochrome: black, white and greys, paper textured. The forest is bamboo, drawn as bamboo: culms built from segments separated by node rings, growing in clumps, with a leaf canopy mass above, never generic smooth trunks or bare poles. The wall of bamboo is dense and dark against a vast white negative space; the opening composition is figure small on the white, forest immense on the right. Ink texture matters: strokes wobble, edges are washed, nothing is vector crisp. Paper grain over the whole frame.
- R3, a complete small game. A title or start state; the figure moves left and right and jumps; terrain or platforms to traverse inside the forest; one countable objective that the page itself communicates to the player (for example, things to gather), with progress visible; a completion state when the objective is met. Keyboard and touch controls.
- R4, parallax and depth. At least three depth layers that move at different rates as the figure advances, with fog or value shift between layers, so entering the forest feels like going deeper, not sideways.
- R5, telemetry surface. The page exposes window.__umbral with live values: { started, playerX, playerY, layers, goalTotal, goalCollected, consoleErrors }. started is true once play begins; playerX and playerY are the figure's current position in any consistent coordinate system; layers is the number of parallax depth layers; goalTotal and goalCollected report the objective; consoleErrors counts console errors since load. The page also exposes window.__umbral.start(), which begins play programmatically; play must also begin by click, tap or key.
- R6, deterministic checks gate. The gate serves the page and reads window.__umbral and the rendered canvas, never screenshots for judgement:
  - C1: the page loads and settles with window.__umbral present and consoleErrors === 0.
  - C2: the rendered frame is monochrome: sampled canvas pixels show no colour saturation beyond ink tolerance.
  - C3: after start, holding ArrowRight for 2.5 seconds increases playerX by more than 40 units.
  - C4: pressing Space makes playerY depart from its standing value by more than 10 units and return: a real jump.
  - C5: layers >= 3, as the brief demands parallax.
- R7, no manual rescue. If the run fails the checks gate or the panel, it is recorded as failed, with loopbacks and cost. Nobody edits the product by hand.
- R8, the final verdict is the owner playing the page, side by side with the two artifacts this brief already produced outside the line. The checks gate and the panel are evidence. They do not replace the play verdict.
- R9, scope fence. This spec is implemented only inside this disposable repository. The Astra routing here rests on this repo's decision 0001; the factory and its decision 0012 are not changed by this run.

## Scenarios

### Scenario: Clean load
- S1: Given the built page served over HTTP, when it loads and settles, then window.__umbral exists and consoleErrors is 0.

### Scenario: Monochrome frame
- S2: Given the page rendering, when the gate samples the canvas, then pixels carry no colour beyond ink tolerance.

### Scenario: The figure walks
- S3: Given play has started, when ArrowRight is held for 2.5 seconds, then playerX has increased by more than 40 units.

### Scenario: The figure jumps
- S4: Given the figure standing, when Space is pressed, then playerY departs by more than 10 units and returns.

### Scenario: Parallax depth
- S5: Given the page running, when the gate reads window.__umbral, then layers is at least 3.

### Scenario: An objective exists
- S6: Given the page running, when the gate reads window.__umbral, then goalTotal is at least 1 and goalCollected starts at 0.


## Diff summary

- index.html: +32, -32
- runs/wo-gh-1/attempts/1/builder.output.md: +1, -1
- runs/wo-gh-1/attempts/1/checks-gate.pre-review.output.md: +3, -3
- runs/wo-gh-1/attempts/1/reviewer-spec.output.md: +4, -3
- runs/wo-gh-1/attempts/1/reviewer-spec.review.json: +4, -3
- runs/wo-gh-1/attempts/1/spec-writer.output.md: +38, -38
- runs/wo-gh-1/attempts/1/test-writer.output.md: +47, -58
- runs/wo-gh-1/builder.output.md.usage.json: +1, -1
- runs/wo-gh-1/builder.packet.md: +55, -12
- runs/wo-gh-1/checks-gate.pre-review.output.md: +4, -4
- runs/wo-gh-1/craft.json: +38, -38
- runs/wo-gh-1/envelopes/approver.envelope.json: +1, -1
- runs/wo-gh-1/envelopes/builder.envelope.json: +22, -5
- runs/wo-gh-1/envelopes/checks-gate.envelope.json: +2, -2
- runs/wo-gh-1/envelopes/intake.envelope.json: +2, -2
- runs/wo-gh-1/envelopes/reviewer-architecture.envelope.json: +1, -1
- runs/wo-gh-1/envelopes/reviewer-design.envelope.json: +183, -5
- runs/wo-gh-1/envelopes/reviewer-security.envelope.json: +1, -1
- runs/wo-gh-1/envelopes/reviewer-spec.envelope.json: +11, -11
- runs/wo-gh-1/envelopes/reviewer-tests.envelope.json: +3, -3
- runs/wo-gh-1/envelopes/reviewer-ux.envelope.json: +149, -5
- runs/wo-gh-1/envelopes/spec-writer.envelope.json: +6, -6
- runs/wo-gh-1/envelopes/test-writer.envelope.json: +8, -8
- runs/wo-gh-1/events.jsonl: +26, -0
- runs/wo-gh-1/intake.output.md.usage.json: +1, -1
- runs/wo-gh-1/intake.packet.md: +2, -2
- runs/wo-gh-1/report.json: +2723, -1807
- runs/wo-gh-1/reviewer-architecture.packet.md: +49, -1
- runs/wo-gh-1/reviewer-design.packet.md: +29, -31
- runs/wo-gh-1/reviewer-security.packet.md: +45, -0
- runs/wo-gh-1/reviewer-spec.output.md: +3, -3
- runs/wo-gh-1/reviewer-spec.output.md.usage.json: +1, -1
- runs/wo-gh-1/reviewer-spec.packet.md: +45, -0
- runs/wo-gh-1/reviewer-spec.review.json: +3, -3
- runs/wo-gh-1/reviewer-tests.output.md.usage.json: +1, -1
- runs/wo-gh-1/reviewer-tests.packet.md: +62, -15
- runs/wo-gh-1/reviewer-ux.packet.md: +19, -18
- runs/wo-gh-1/routing.json: +3, -3
- runs/wo-gh-1/spec-writer.output.md: +38, -38
- runs/wo-gh-1/spec-writer.output.md.usage.json: +1, -1
- runs/wo-gh-1/spec-writer.packet.md: +2, -2
- runs/wo-gh-1/state.json: +77, -42
- runs/wo-gh-1/test-writer.output.md: +37, -58
- runs/wo-gh-1/test-writer.output.md.usage.json: +1, -1
- runs/wo-gh-1/test-writer.packet.md: +3, -3
- tests/wo-gh-1.journey.json: +1, -1
- tests/wo-gh-1.spec.js: +142, -121

## Evidence

Contact sheet: runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/overview.png

## File access allowlist

This packet may only embed content from:
- design/DESIGN.md
- design/tokens.json
- .openspec/specs/umbral/spec.md
- index.html
- runs/wo-gh-1/attempts/1/builder.output.md
- runs/wo-gh-1/attempts/1/checks-gate.pre-review.output.md
- runs/wo-gh-1/attempts/1/reviewer-spec.output.md
- runs/wo-gh-1/attempts/1/reviewer-spec.review.json
- runs/wo-gh-1/attempts/1/spec-writer.output.md
- runs/wo-gh-1/attempts/1/test-writer.output.md
- runs/wo-gh-1/builder.output.md.usage.json
- runs/wo-gh-1/builder.packet.md
- runs/wo-gh-1/checks-gate.pre-review.output.md
- runs/wo-gh-1/craft.json
- runs/wo-gh-1/envelopes/approver.envelope.json
- runs/wo-gh-1/envelopes/builder.envelope.json
- runs/wo-gh-1/envelopes/checks-gate.envelope.json
- runs/wo-gh-1/envelopes/intake.envelope.json
- runs/wo-gh-1/envelopes/reviewer-architecture.envelope.json
- runs/wo-gh-1/envelopes/reviewer-design.envelope.json
- runs/wo-gh-1/envelopes/reviewer-security.envelope.json
- runs/wo-gh-1/envelopes/reviewer-spec.envelope.json
- runs/wo-gh-1/envelopes/reviewer-tests.envelope.json
- runs/wo-gh-1/envelopes/reviewer-ux.envelope.json
- runs/wo-gh-1/envelopes/spec-writer.envelope.json
- runs/wo-gh-1/envelopes/test-writer.envelope.json
- runs/wo-gh-1/events.jsonl
- runs/wo-gh-1/intake.output.md.usage.json
- runs/wo-gh-1/intake.packet.md
- runs/wo-gh-1/report.json
- runs/wo-gh-1/reviewer-architecture.packet.md
- runs/wo-gh-1/reviewer-design.packet.md
- runs/wo-gh-1/reviewer-security.packet.md
- runs/wo-gh-1/reviewer-spec.output.md
- runs/wo-gh-1/reviewer-spec.output.md.usage.json
- runs/wo-gh-1/reviewer-spec.packet.md
- runs/wo-gh-1/reviewer-spec.review.json
- runs/wo-gh-1/reviewer-tests.output.md.usage.json
- runs/wo-gh-1/reviewer-tests.packet.md
- runs/wo-gh-1/reviewer-ux.packet.md
- runs/wo-gh-1/routing.json
- runs/wo-gh-1/spec-writer.output.md
- runs/wo-gh-1/spec-writer.output.md.usage.json
- runs/wo-gh-1/spec-writer.packet.md
- runs/wo-gh-1/state.json
- runs/wo-gh-1/test-writer.output.md
- runs/wo-gh-1/test-writer.output.md.usage.json
- runs/wo-gh-1/test-writer.packet.md
- tests/wo-gh-1.journey.json
- tests/wo-gh-1.spec.js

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


Return one review JSON object without duplicate fields. station must equal reviewer-design. verdict (least to most severe): {"pass": "acceptable", "changes_requested": "needs revision", "fail": "blocking defect"}. findings is an array of nonblank strings. If split, include both quality and compliance objects, each with verdict and findings. Only split reviews may omit top-level findings. Overall verdict cannot be more favorable than either section. Use real observations, never copy example judgments.
Valid skeleton: {"station":"reviewer-design","verdict":"pass","findings":["Observed the transition"],"quality":{"verdict":"pass","findings":[]},"compliance":{"verdict":"pass","findings":[]},"evidence":[{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/trace.json","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/390x844-changed-pair.png","observation":"Visible change","scores":{"composition and hierarchy":8,"palette and contrast":8,"texture":8,"detail":8,"lighting":8,"visual consistency":8,"responsive layout":8}},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/390x844-failure-pair.png","observation":"Visible change","scores":{"composition and hierarchy":8,"palette and contrast":8,"texture":8,"detail":8,"lighting":8,"visual consistency":8,"responsive layout":8}},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/390x844-recovery-pair.png","observation":"Visible change","scores":{"composition and hierarchy":8,"palette and contrast":8,"texture":8,"detail":8,"lighting":8,"visual consistency":8,"responsive layout":8}},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/390x844-complete-pair.png","observation":"Visible change","scores":{"composition and hierarchy":8,"palette and contrast":8,"texture":8,"detail":8,"lighting":8,"visual consistency":8,"responsive layout":8}},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/1280x800-changed-pair.png","observation":"Visible change","scores":{"composition and hierarchy":8,"palette and contrast":8,"texture":8,"detail":8,"lighting":8,"visual consistency":8,"responsive layout":8}},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/1280x800-failure-pair.png","observation":"Visible change","scores":{"composition and hierarchy":8,"palette and contrast":8,"texture":8,"detail":8,"lighting":8,"visual consistency":8,"responsive layout":8}},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/1280x800-recovery-pair.png","observation":"Visible change","scores":{"composition and hierarchy":8,"palette and contrast":8,"texture":8,"detail":8,"lighting":8,"visual consistency":8,"responsive layout":8}},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/1280x800-complete-pair.png","observation":"Visible change","scores":{"composition and hierarchy":8,"palette and contrast":8,"texture":8,"detail":8,"lighting":8,"visual consistency":8,"responsive layout":8}},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/anchor-0-390x844-changed.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/before-390x844-changed.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/anchor-0-1280x800-changed.png","observation":"Visible change"},{"path":"runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/before-1280x800-changed.png","observation":"Visible change"}]}

Design and UX reviewers must include both quality and compliance objects, each with verdict and findings. Overall verdict must reflect the stricter judgment. Tests reviewers use top-level findings. Inspect the current trace and each paired image. Include nonempty findings and an evidence array in your review JSON. For each listed path include {"path":"exact relative path","observation":"what you observed in this artifact"}. For every -pair.png evidence item, design and UX must add a scores object. Grade both frames against the anchors and give the lower score per dimension as an integer 0 to 10. Below 8 requires a nonpassing quality verdict. Design keys ["composition and hierarchy", "palette and contrast", "texture", "detail", "lighting", "visual consistency", "responsive layout"]. UX keys controls, pacing, usability. Report defects with the affected action and expected behavior.
Required interaction artifacts: ["runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/trace.json", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/390x844-changed-pair.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/390x844-failure-pair.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/390x844-recovery-pair.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/390x844-complete-pair.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/1280x800-changed-pair.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/1280x800-failure-pair.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/1280x800-recovery-pair.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/1280x800-complete-pair.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/anchor-0-390x844-changed.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/before-390x844-changed.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/anchor-0-1280x800-changed.png", "runs/wo-gh-1/journey-0f70598b5ae84f1c88a11651c36c1256/before-1280x800-changed.png"]



## Executable acceptance criteria
Reference: Umbral forest, 390 × 844
Examples (stdin and expected stdout): [{"expected": "playable\n", "input": "start"}]

## Owner ruling

Fill the optional review field owner_ruling (a string with the question and the options you see) only when a finding cannot be resolved by the builder inside this order's guardrails: a requirement contradicts a protected path or an existing protected test, two requirements conflict, or the fix needs an authorization the order does not give. A finding the builder can fix is never an owner ruling. Your verdict stays pass, fail or changes_requested.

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

## Craft skills

Curated craft guidance resolved for this station and this work order. Order of authority: the work order and its spec, then the project design system and decisions, then promoted practices, then these skills. Where a skill conflicts with any of those, the skill yields. Apply what fits the work in front of you; a skill is a bar to meet, not a checklist to recite.

### Skill: environment-art

Pick a foreground subject, a repeated midground form and a distant depth cue. For each, name scale relative to the avatar, overlap order, silhouette, edge treatment and a distinguishing construction detail. Describe negative space in thirds of the image.
Build the repeated form from its actual structure. For bamboo, vary tapered internode length, node rings, branch joints and leaf clusters. Seed variation once. Separate world coordinates from camera offsets and keep landmarks stable across retries.
Compare entry and mid-level frames at the same scale. Check that the avatar, landing edge and recovery cue survive fog and occlusion at phone size. If a layer is weak, isolate its geometry or lighting before changing the entire palette.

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

