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
