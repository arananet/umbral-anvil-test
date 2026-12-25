# umbral-anvil-test: project brain

This repository is a disposable ANVIL consumer built for one controlled
comparison. The owner gave one brief three ways: a direct single pass by
GPT-6.3 Astra (which produced the game Umbral, extracted outside this
repo), a hand built proof by the operator, and now this line, running
GPT-6.3 Astra at every station under the factory's full ceremony. The
canonical spec is .openspec/specs/umbral/spec.md. Nothing here is a
product launch. The run stops at the human gate on its branch; nothing
merges to main and nothing publishes from this repo.

## The task

Build the game the spec describes: a monochrome ink bamboo forest
browser game. A tiny figure on a vast white emptiness before a dense
wall of bamboo; the figure walks in and plays: movement, jumping,
terrain or platforms, one countable objective, a completion state.
Black, white and greys only. Parallax depth of at least three layers.
The aesthetic is the product: bamboo drawn as bamboo (segmented culms,
node rings, clumps, leaf canopy), ink texture, paper grain.

## Deliverable contract

- The page entry is index.html at the repository root, served
  statically over HTTP. No build step, no runtime dependencies, no
  network resources at runtime. Vanilla JavaScript on canvas.
- The page exposes window.__umbral = { started, playerX, playerY,
  layers, goalTotal, goalCollected, consoleErrors } with live values,
  plus window.__umbral.start(), per spec R5.
- The checks gate (anvil.json) runs: the checks harness install, and
  node tools/checks/umbral_check.mjs, which verifies C1 to C5 and S6
  from the spec against the served page. Run the project checks
  yourself before handing off.

## Fairness rules

- Same model as the direct pass (GPT-6.3 Astra, this repo's decision
  0001), same caps family as the owner's earlier arena experiment:
  anvil.yaml efficiency, max_run_tokens 4000000, max_runtime_turns
  100, station budgets as configured. Cost is reported in dollars
  first, from the gateway logs.
- The brief in the spec is the owner's own ask, kept at brief level on
  purpose. Elaborating it is the line's work. Do not ask the owner to
  elaborate it mid-run.
- No manual rescue. A failed gate or panel is recorded as failed,
  with loopbacks and cost.
- The final verdict is the owner playing the page, side by side with
  the direct pass artifact and the hand built proof. Checks and panel
  are evidence, not the verdict.
