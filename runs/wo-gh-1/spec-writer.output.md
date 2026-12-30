{
  "sources": {
    "design/reference/umbral.jpg": {
      "composition": {
        "component": "atmosphere",
        "observation": "A dark upper band gives way to a broad pale field. A very small dark figure occupies the lower portion, with substantial empty space separating it from the canopy.",
        "implementation": "Use the thumbnail's scale contrast and vertical value distribution, adapting the opening to the brief's right-heavy forest and empty white left. Preserve the tiny figure and generous breathing room through responsive camera framing.",
        "check": "Reject a uniformly filled opening, a centered hero dominating the frame, or a canopy without a substantial pale field beneath it."
      },
      "geometry": {
        "component": "forest",
        "observation": "Numerous narrow, near-vertical stems descend from the canopy at irregular intervals. Their apparent widths and visibility vary. A long, thin horizontal landing surface crosses the lower frame.",
        "implementation": "Generate seeded clumps of tapered, jointed bamboo with irregular lean, spacing and widths. Build walkable surfaces from narrow brush-painted ledges with visible supporting strokes.",
        "check": "Reject evenly spaced straight lines, smooth featureless poles, or landing surfaces indistinguishable from background strokes."
      },
      "materials": {
        "component": "atmosphere",
        "observation": "The pale field is mottled rather than flat. Dark marks have uneven density, and distant forms dissolve into soft grey.",
        "implementation": "Generate local grayscale paper grain, translucent wash masks and dry-brush stamps in offscreen canvases. Composite a subtle grain pass across the entire finished frame.",
        "check": "Reject pristine white fills, mechanically sharp outlines, repeated obvious texture tiles or noise strong enough to obscure the figure."
      },
      "lighting": {
        "component": "atmosphere",
        "observation": "The measured upper row is dark at 99, 105, 97, while the middle and lower rows range from 204 to 216. The thumbnail shows stronger darks above and luminous mist below.",
        "implementation": "Build a dark layered crown over a bright paper ground. Fade distant stems into vertically graded white fog. Convert all tonal references to neutral luminance, overriding the measured palette's slight chroma.",
        "check": "Reject a dark floor competing with the canopy, equally dark stems at every depth, or any visibly tinted canvas pixels."
      },
      "technique": {
        "component": "interface",
        "observation": "Small symbols occupy the upper edge, a short line of text sits against the dark upper field, and faint circular control marks appear along the bottom. The central view remains largely unobstructed.",
        "implementation": "Draw original brush-ring control icons and restrained grayscale lettering using local system fonts. Place concise input-specific hints in clear margins with contrasting ink or paper backing.",
        "check": "Reject large opaque HUD panels, illegible pale-on-pale hints, clipped touch rings or controls covering the figure's landing route."
      }
    }
  },
  "components": {
    "atmosphere": {
      "criterion": "Ink wash and fog separate foreground, middle distance and background.",
      "observation": "The thumbnail's dark crown, progressively paler stems and diffuse lower field create depth without strong outlines. Its measured contrast is 67.6.",
      "implementation": "Use seeded procedural canvas assets: paper fibers, irregular wash clouds and four independently scrolling forest planes at 0.16, 0.38, 0.68 and 1.12 camera speed. Interleave translucent white fog, increasing density behind distant planes. Gradually surround the player with forest as the camera advances.",
      "check": "Reject a flat wallpaper moving as one sheet, abrupt rectangular fog boundaries, a blank untextured white field or foreground ink that hides the player. Compare the opening and interior at portrait and landscape sizes."
    },
    "figure": {
      "criterion": "Readable pose, limbs and clothing silhouette at game scale.",
      "observation": "The thumbnail shows a small dark, leaning figure against pale space on a narrow horizontal support. Fine costume details cannot be established at this resolution.",
      "implementation": "Create an original procedural ink sprite with a distinct head, bent torso, flared coat hem, alternating legs and reaching arms. Animate grounded stride, idle weight shift, ascent and landing. Keep the silhouette small relative to the forest but enforce a readable minimum screen size and a pale local backdrop.",
      "check": "Reject a dot, stick placeholder, merged rectangular body, sliding static pose, feet detached from the ledge or a silhouette lost against dark bamboo at any viewport."
    },
    "forest": {
      "criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes.",
      "observation": "The thumbnail shows dense narrow vertical growth, lighter receding stems and a nearly continuous dark overhead mass. Individual node anatomy is not reliably resolved; segmented bamboo is required by the brief.",
      "implementation": "Generate original reusable ink stamps for tapered internodes, swollen node rings, fine branching twigs and pointed leaf clusters. Assemble irregular fan-shaped clumps with shared roots, broken edges, overlapping crowns and distinct grayscale ranges. Begin with a commanding right-hand wall and reveal deeper stands during traversal.",
      "check": "Reject smooth generic tree trunks, bare repeated poles, uniform picket spacing, a solid black canopy rectangle or identical silhouettes repeated across planes. Nearby culms must visibly show joints and leaves."
    },
    "ground": {
      "criterion": "Visible contact with traversable terrain and readable landing edges.",
      "observation": "A narrow dark-edged platform and faint marks below it provide a clear horizontal footing within the otherwise washed-out lower field.",
      "implementation": "Use the same world-space top segments for collision and painted ledges. Draw broken ink lips, pale wash undersides, sparse bamboo supports and small contact shadows. Start with uninterrupted ground, then introduce reachable stepped platforms and forgiving recovery below gaps.",
      "check": "Reject invisible collision surfaces, floating feet, ambiguous landing lips, impossible jumps or decoration mistaken for a platform. Verify every objective remains reachable on narrow and wide layouts."
    },
    "interface": {
      "criterion": "Legible illustrated controls and localized hints appropriate for the input device.",
      "observation": "The thumbnail uses modest top-edge indicators, a compact instruction line and faint circular bottom controls rather than a dominant interface. Exact reference wording is not reliably legible.",
      "implementation": "Draw original arrow and jump glyphs inside imperfect ink rings. Show keyboard hints for arrows and Space or touch hints beside the relevant controls, switching on actual input. Use a compact title, a five-leaf objective counter and a completion inscription. Reserve safe-area margins and at least 44 CSS pixels per touch target.",
      "check": "Reject keyboard-only instructions on touch, tiny or overlapping hit targets, unreadable progress, a hidden completion state or controls obscuring the next landing. Verify simultaneous movement and jump with two touches."
    }
  },
  "approaches": [
    {
      "name": "Seeded Canvas 2D ink atlas and streamed depth strips",
      "tradeoff": "Generate original brush stamps and short reusable forest strips locally, then composite cached planes with moving fog and a fixed paper overlay. Staged generation limits startup latency; bounded strip recycling keeps frame cost low. Carefully seeded variation avoids visible repetition. One renderer and shared world geometry simplify maintenance and delivery without dependencies.",
      "validation": "Inspect opening balance, close bamboo joints, canopy density, grain and fog at multiple aspect ratios. Traverse the full route while checking strip seams, frame pacing, distinct plane displacement, readable silhouettes and all telemetry gates.",
      "scores": {
        "fidelity": 5,
        "performance": 5,
        "maintainability": 4,
        "delivery": 5
      }
    },
    {
      "name": "Canvas 2D retained brush scene with adaptive redraw",
      "tradeoff": "Store individual procedural culms, leaf sprays, washes and terrain as seeded world objects. Cull by viewport and redraw visible groups with cached brush primitives. Offers precise local composition and flexible depth transitions with little initial baking, but dense crowns increase per-frame latency and require more tuning, culling logic and device testing.",
      "validation": "Compare the densest interior against the opening for ink quality and depth. Stress simultaneous touch input and jumping while crossing clump boundaries. Check that adaptive detail never removes node rings, canopy mass or landing edges; repeat telemetry and completion tests.",
      "scores": {
        "fidelity": 5,
        "performance": 3,
        "maintainability": 4,
        "delivery": 4
      }
    }
  ],
  "game": {
    "entry": "Root index.html with local vanilla JavaScript and Canvas 2D. No build, external assets, runtime requests or required audio.",
    "opening": "Start on a pale approach with the lone figure near the lower-left third and towering bamboo concentrated on the right. Show a restrained title and the instruction to gather five white leaves.",
    "objective": "Collect five outlined white bamboo leaves distributed along the forest route. Each has a dark offset ink mark for visibility in mist. Display collected/5 from the title onward; collecting the fifth reveals a completion inscription and replay control.",
    "movement": "Fixed-step physics in world units, 150 units/second walking, 360 units/second jump impulse and 900 units/second squared gravity. Keep the first 450 units unobstructed. Use one-way ledges, short jump buffering, coyote time and safe recovery.",
    "input": "Click, tap or key starts play, including the first movement or jump command. Support ArrowLeft, ArrowRight, A, D and Space plus independent captured touch pointers for left, right and jump. Clear held inputs on blur or cancellation.",
    "layout": "Use a responsive world camera, bounded device-pixel ratio and safe-area-aware screen-space UI. Preserve physics, collectible coordinates and route topology across resize; adjust framing rather than stretching scenery.",
    "depth": "Four independently translated forest planes plus world-space terrain. Transition from the exposed white approach into overlapping culms, fog gaps and a leaf-heavy interior while retaining a readable player corridor."
  },
  "verification": {
    "telemetry": "Install error accounting before initialization. Expose window.__umbral with live started, playerX, playerY, layers, goalTotal, goalCollected and consoleErrors values plus an idempotent start() shared by all start inputs. Count console.error calls since load without suppressing output.",
    "gate": [
      "Serve the repository root over HTTP; confirm a settled canvas, live telemetry and zero console errors.",
      "Sample rendered canvas pixels across title, play and completion; require neutral RGB channels throughout.",
      "Start programmatically and hold ArrowRight for 2.5 seconds; require playerX increase greater than 40.",
      "From standing, press Space; require playerY excursion greater than 10 and return to standing height.",
      "Confirm four rendered parallax planes and verify their different displacements during travel.",
      "Confirm goalTotal is 5 and goalCollected is initially 0."
    ],
    "play": "Complete the route with keyboard and again with touch. Check objective readability, jump timing, recovery, completion and replay. Compare the playable opening and forest interior side by side at phone and desktop sizes; automated checks do not replace the owner's play verdict.",
    "scope": "Confine implementation to this disposable repository under decision 0001. Do not alter the factory or decision 0012. No manual rescue is assumed."
  }
}
