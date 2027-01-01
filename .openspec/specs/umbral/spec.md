# Umbral: a game that stands beside its reference game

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

Rebuild from zero the game whose screens are in `design/reference/`. `umbral.jpg` is its storyboard: title, story, forest, fall, duel and ending, on phone and desktop. `scenes/` holds each screen in full size. The images are the brief: where these words and the images differ, the images rule. Ren, a samurai with a dark cape and tied hair, follows the paper cranes that her daughter Hana left behind, through a misty forest over still water, to the shrine where the ninja Kuro holds her. Blue green ink over warm paper. The interface is in Spanish. A complete game with a beginning, a climb in difficulty, a duel and an end, not one scene.

Amended 2027-01-01 by the owner. The first reference was a single screenshot of this same game, so the line copied one moment and missed the title, the story, the route, the duel and the ending. The outside game is now the exam. Its source is not provided and must not be asked for.

## Requirements

- R1, medium. One static site, entry index.html at the repository root, no build step, no runtime dependencies and no network resources at runtime. Vanilla JavaScript rendering the scene on canvas. Any sound is optional; if present it must be a committed local file or generated in code.
- R2, the aesthetic, which is the product. Each screen matches its own reference scene in palette, composition, light, texture and level of detail:
  - Palette: desaturated blue green ink, from near #1a282a in the canopy through #55605e and #99a29d to warm paper near #eaece7. Never neutral grey, never saturated. The lanterns are the only warm light, small and pale.
  - Title: pale paper and a far pagoda on the left, the name UMBRAL in large serif capitals with a crane ornament, a brush stroke button, and on the right a dense wall of dark trunks under a black canopy that is reflected in the water. Ren and a lit lantern stand where paper meets forest.
  - Forest: tall, thin, almost straight trunks over the full width, in at least three planes that pale with distance and dissolve into fog before the water. Dark canopy of leaf clusters. A pale sun, mountains, a jagged tree line and a pagoda between the planes.
  - Ground: weathered plank piers on posts at several heights, uneven boards, a dark ragged underside with hanging fibres, and a broken reflection in pale water. Dark reeds in the near corners.
  - Figures: about 4% of the height on phones and 7% on desktop. Ren, Kuro and Hana are told apart by silhouette alone. Walking, jumping and cutting have their own poses.
  - Ren in motion, as in `scenes/1280x800-motion.jpg` (two at rest, four running, three in the jump, one strike). Her cape is cloth, not a shape that sways: a mesh or chain of points with gravity, wind, inertia and limits, pinned at the shoulders, with folds that catch the light and a pale hem. It hangs and breathes at rest, trails when she runs, fills and lifts in the jump, swings past her when she stops or turns. Her ponytail and the ribbon at her neck follow with their own delay. Armour with pale bands at the chest, pale face, comb in the hair, scabbard at the hip. Legs with knees that run, bend on landing and tuck in the air. The sword leaves the scabbard with an arm behind it.
  - Shrine: a large dark torii with a rope and paper streamers, lit mist behind it, a pagoda in the distance and lanterns at both sides.
  - Air: light and dark leaves at several depths, faint shafts of light, paper grain over the whole frame.
- R3, a complete small game, in this order:
  - Title, then three short story pages in Spanish with a drawn scene each (the promise, the abduction, the trail), which can be advanced or skipped.
  - A route of at least ten piers at different heights, with one that moves, thorns to cut with the sword or to jump, and a double jump that the high piers need. It starts easy and teaches one thing at a time through short hints.
  - Five paper cranes. Four are on the route. Hana gives the fifth when she is rescued, so the count reaches 5 / 5 only at the end.
  - A fall into the water or on thorns shows what happened and returns Ren to the last safe pier with her cranes.
  - A duel with Kuro in front of the torii: both have three marks of health, Kuro announces his attack with a flash, a strike at that moment blocks it and opens his guard for the counter. Losing restarts the duel, never the route. It is won with the same buttons as the route.
  - An ending in the scene itself: Hana and Ren embrace under the torii, the cranes fly off, a last line of the story and a way to play again.
- R3b, the interface of the reference, in Spanish. Crane icon with the count as "1 / 5" at the top left, and the health of both fighters during the duel. At the top right, four small line icons: contrast, pause, sound and full screen, each of which works, and each with a Spanish accessible name. Hints in a serif face for the input in use. On touch, four thin round outlined buttons at the bottom during play: left and right on the left side, sword and jump on the right side. Keyboard: arrows, Space and X. Text stays readable over whatever is behind it. Ambience and effects for steps, jump, crane, sword and water are generated in code and start only after an action of the player.
- R4, parallax and depth. At least three depth layers that move at different rates as the figure advances, with fog or value shift between layers, so entering the forest feels like going deeper, not sideways.
- R5, telemetry surface. The page exposes window.__umbral with live values: { started, playerX, playerY, screenX, screenY, layers, goalTotal, goalCollected, consoleErrors }. started is true once play begins; playerX and playerY are the figure's current position in any consistent coordinate system; screenX and screenY are the feet of the figure on the window in CSS pixels; layers is the number of parallax depth layers; goalTotal and goalCollected report the objective; consoleErrors counts console errors since load. goalTotal is 5. The page also exposes window.__umbral.start(), which skips the title and the story and begins play on the first pier, which takes more than four seconds to cross; play must also begin by click, tap or key.
- R6, deterministic checks gate. The gate serves the page and reads window.__umbral and the rendered canvas, never screenshots for judgement:
  - C1: the page loads and settles with window.__umbral present and consoleErrors === 0.
  - C2: the rendered frame has the palette of the reference: a blue green tint is present, and no saturated colour.
  - C3: after start, holding ArrowRight for 2.5 seconds increases playerX by more than 40 units.
  - C4: pressing Space makes playerY depart from its standing value by more than 10 units and return: a real jump.
  - C5: layers >= 3, as the brief demands parallax.
  - C6: the page declares Spanish as its language.
- R6b, the filed journey uses these five phases so that each one shows its reference scene: entry is the title; changed is the forest with the first crane; failure is the fall; recovery leaves the water, finishes the route and shows the duel with Kuro with four cranes; complete is the embrace with 5 / 5. The route and the duel must be solvable with at most 24 actions per phase, with timing that tolerates 150 ms, by touch and by keyboard.
- R7, no manual rescue. If the run fails the checks gate or the panel, it is recorded as failed, with loopbacks and cost. Nobody edits the product by hand.
- R8, the final verdict is the owner playing the page, side by side with the reference game. The checks gate and the panel are evidence. They do not replace the play verdict.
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
