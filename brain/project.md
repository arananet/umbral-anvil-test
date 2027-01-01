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

Rebuild from zero the game shown in design/reference, as the spec
describes it: a storyboard (umbral.jpg) and every screen in full size
(scenes/). The images rule over any words. Ren follows four paper
cranes through a misty forest of piers over water, fights Kuro in
front of a torii and gets the fifth crane from her daughter Hana.
Title, story, route, duel, ending. Blue green ink over warm paper, in
Spanish. Each screen must hold beside its own scene, and the game
must be as complete as the reference.

The single file may grow to 40000 bytes. One answer cannot hold that:
deliver first the whole journey, playable from title to ending, in
about 28000 bytes, and use every later pass to add detail where the
comparison sheets show the largest difference. Share drawing code
between screens. Give Ren's cape, hair and run a real share of the
bytes: she is on every screen. Draw static planes once into offscreen canvases so
that a frame stays under 16 ms.

## Deliverable contract

- The page entry is index.html at the repository root, served
  statically over HTTP. No build step, no runtime dependencies, no
  network resources at runtime. Vanilla JavaScript on canvas.
- The page exposes window.__umbral = { started, playerX, playerY,
  screenX, screenY,
  layers, goalTotal, goalCollected, consoleErrors } with live values,
  plus window.__umbral.start(), per spec R5.
- The checks gate (anvil.json) runs: the checks harness install, and
  node tools/checks/umbral_check.mjs, which verifies C1 to C6 and S6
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
