# Task packet: reviewer-security

## Station prompt

# Reviewer Security

## Role
Check the change for security risks and unsafe defaults.

## Inputs
- code change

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
  "station": "reviewer-security",
  "verdict": "pass | fail | changes_requested",
  "findings": [
    "Specific finding with reference to design system rule or quality bar",
    "Another finding if applicable"
  ]
}

The station field must equal "reviewer-security", the verdict must be one of pass, fail, or changes_requested, and findings must be a list of strings.

Fill the optional field owner_ruling, a string with the question and the options you see, only when a finding cannot be resolved by the builder inside the order's guardrails (a requirement contradicts a protected path or an existing protected test, two requirements conflict, or the fix needs an authorization the order does not give); a finding the builder can fix is never an owner ruling, and the verdict stays pass, fail or changes_requested.

Return one review JSON object without duplicate fields. station must equal reviewer-security. verdict (least to most severe): {"pass": "acceptable", "changes_requested": "needs revision", "fail": "blocking defect"}. findings is an array of nonblank strings. If split, include both quality and compliance objects, each with verdict and findings. Only split reviews may omit top-level findings. Overall verdict cannot be more favorable than either section. Use real observations, never copy example judgments.
Valid skeleton: {"station":"reviewer-security","verdict":"pass","findings":[]}

## Executable acceptance criteria
Reference: Umbral forest, 390 × 844
Examples (stdin and expected stdout): [{"expected": "playable\n", "input": "start"}]
## Consumption discipline

Read the spec and the relevant upstream artifacts first. Search before opening files; read only the relevant ranges. Bound command output and summarize long test logs with failures and a path to the full log. Run focused checks while editing and the required project checks at handoff. Reuse valid upstream work. Keep the final handoff concise, with changed files, evidence and unresolved issues. Preserve the required output contract.


## Owner ruling

Fill the optional review field owner_ruling (a string with the question and the options you see) only when a finding cannot be resolved by the builder inside this order's guardrails: a requirement contradicts a protected path or an existing protected test, two requirements conflict, or the fix needs an authorization the order does not give. A finding the builder can fix is never an owner ruling. Your verdict stays pass, fail or changes_requested.


## Craft skills

Curated craft guidance resolved for this station and this work order. Order of authority: the work order and its spec, then the project design system and decisions, then promoted practices, then these skills. Where a skill conflicts with any of those, the skill yields. Apply what fits the work in front of you; a skill is a bar to meet, not a checklist to recite.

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

Your complete answer is exactly one review JSON object written to runs/wo-gh-1/reviewer-security.review.json. The free output transcript stays as provenance and is never parsed for a review.
