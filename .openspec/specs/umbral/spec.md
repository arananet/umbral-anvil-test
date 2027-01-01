# Umbral: a game that looks like its reference painting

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

Make the game shown in `design/reference/umbral.jpg`. The image is the brief: where these words and the image differ, the image rules. It shows a tiny caped figure on a wooden walkway above still water, inside a tall misty forest. Deep blue green ink at the top fades into pale warm paper at the bottom. Thin straight trunks fill the whole width and vanish into fog, with mountains and a far tree line behind them, a hanging leaf canopy, and leaves drifting across. The interface is in Spanish. A game, not a screensaver: the figure walks, jumps and cuts its way through the forest.

Amended 2027-01-01 by the owner. The first brief asked for black, white and greys, segmented bamboo and a white emptiness. That contradicted the image, and the run of 2027-01-01 followed the words.

## Requirements

- R1, medium. One static site, entry index.html at the repository root, no build step, no runtime dependencies and no network resources at runtime. Vanilla JavaScript rendering the scene on canvas. Any sound is optional; if present it must be a committed local file or generated in code.
- R2, the aesthetic, which is the product. Match the reference in palette, composition, light, texture and level of detail:
  - Palette: desaturated blue green ink, from near #1a282a in the canopy through #55605e and #99a29d to warm paper near #eaece7. Never neutral grey, never saturated.
  - Forest: tall, thin, almost straight trunks over the full width, in at least three planes that pale with distance and dissolve into fog before they reach the water. A dark canopy of hanging leaf clusters at the top. Distant mountains and a jagged tree line between the planes.
  - Ground: a weathered plank walkway with uneven boards, a dark ragged underside with hanging fibres, posts, and its broken reflection in pale water. Dark reeds in the near corner.
  - Figure: small, about 4% of the height, with a dark flowing cape, tied hair and a readable pose.
  - Air: light and dark leaves drifting at several depths, a faint shaft of light, paper grain over the whole frame.
  - The title screen is the same place, already painted in full. It is never mostly blank.
- R3, a complete small game. A title or start state; the figure moves left and right, jumps and swings a sword that does something useful on the route, such as cutting growth that blocks the way; platforms to cross; five paper cranes to gather with visible progress; a fall and a recovery that keeps progress; a completion state and a way to play again. Keyboard and touch.
- R3b, the interface of the reference, in Spanish. Crane icon with the count as "1 / 5" at the top left. At the top right, four small line icons: contrast, pause, sound and full screen, each of which works, and each with a Spanish accessible name. A short hint in a serif face under them, for the input in use. On touch, four thin round outlined buttons at the bottom: left and right on the left side, sword and jump on the right side. Text stays readable over whatever is behind it. Sound is generated in code and starts only after an action of the player.
- R4, parallax and depth. At least three depth layers that move at different rates as the figure advances, with fog or value shift between layers, so entering the forest feels like going deeper, not sideways.
- R5, telemetry surface. The page exposes window.__umbral with live values: { started, playerX, playerY, layers, goalTotal, goalCollected, consoleErrors }. started is true once play begins; playerX and playerY are the figure's current position in any consistent coordinate system; layers is the number of parallax depth layers; goalTotal and goalCollected report the objective; consoleErrors counts console errors since load. The page also exposes window.__umbral.start(), which begins play programmatically; play must also begin by click, tap or key.
- R6, deterministic checks gate. The gate serves the page and reads window.__umbral and the rendered canvas, never screenshots for judgement:
  - C1: the page loads and settles with window.__umbral present and consoleErrors === 0.
  - C2: the rendered frame has the palette of the reference: a blue green tint is present, and no saturated colour.
  - C3: after start, holding ArrowRight for 2.5 seconds increases playerX by more than 40 units.
  - C4: pressing Space makes playerY depart from its standing value by more than 10 units and return: a real jump.
  - C5: layers >= 3, as the brief demands parallax.
  - C6: the page declares Spanish as its language.
- R7, no manual rescue. If the run fails the checks gate or the panel, it is recorded as failed, with loopbacks and cost. Nobody edits the product by hand.
- R8, the final verdict is the owner playing the page, side by side with the two artifacts this brief already produced outside the line. The checks gate and the panel are evidence. They do not replace the play verdict.
- R9, scope fence. This spec is implemented only inside this disposable repository. The Astra routing here rests on this repo's decision 0001; the factory and its decision 0012 are not changed by this run.

## Scenarios

### Scenario: Clean load
- S1: Given the built page served over HTTP, when it loads and settles, then window.__umbral exists and consoleErrors is 0.

### Scenario: Palette of the reference
- S2: Given the page rendering, when the gate samples the canvas, then the pixels carry the blue green tint of the reference and no saturated colour.

### Scenario: The figure walks
- S3: Given play has started, when ArrowRight is held for 2.5 seconds, then playerX has increased by more than 40 units.

### Scenario: The figure jumps
- S4: Given the figure standing, when Space is pressed, then playerY departs by more than 10 units and returns.

### Scenario: Parallax depth
- S5: Given the page running, when the gate reads window.__umbral, then layers is at least 3.

### Scenario: An objective exists
- S6: Given the page running, when the gate reads window.__umbral, then goalTotal is at least 1 and goalCollected starts at 0.

### Scenario: Spanish interface
- S7: Given the page loaded, when the gate reads the document language, then it is Spanish.
