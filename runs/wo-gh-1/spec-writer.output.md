{
  "sources": {
    "design/reference/umbral.jpg": {
      "composition": {
        "component": "atmosphere",
        "observation": "The portrait thumbnail concentrates darkness in the upper third. A small figure occupies a narrow horizontal crossing low in a large pale field. The measured top row is 99,105,97 versus 209,216,207 below.",
        "implementation": "Use the reference's scale contrast and empty paper, adapting the forest to the right as required by the brief. Place the opening figure near 28% width and 76% height, with an irregular forest boundary near 58% width and dark canopy overhead on the right.",
        "check": "Reject if the opening fills the sky uniformly, centers a large avatar, or leaves no uninterrupted pale expanse between figure and forest."
      },
      "geometry": {
        "component": "forest",
        "observation": "Numerous slender vertical marks descend from an irregular dark upper mass. Their widths, spacing and visible lengths vary. A thin, strongly horizontal crossing contrasts with them. Individual node details are not resolved in the thumbnail.",
        "implementation": "Generate seeded clumps of slightly inclined segmented bamboo with tapered internodes, uneven node collars, branch forks and pointed leaf sprays. Draw horizontal terrain with broken brush edges and sparse supports.",
        "check": "Reject evenly spaced straight poles, uninterrupted smooth trunks, a rectangular canopy or terrain indistinguishable from background strokes."
      },
      "materials": {
        "component": "atmosphere",
        "observation": "The pale field is mottled rather than flat. Vertical strokes vary in opacity and dissolve into soft grey patches. The supplied palette has slight channel differences.",
        "implementation": "Translate the measured values into equal-channel greys only. Generate a seeded paper-fibre tile, stippled dry-brush stamps and translucent wash masks locally on offscreen canvases; composite grain across the entire visible canvas.",
        "check": "Reject clean solid vector fills, uniform white voids, repeated obvious texture tiles or any visibly tinted pixel."
      },
      "lighting": {
        "component": "atmosphere",
        "observation": "Dark overhead foliage gives way to increasingly pale verticals and luminous mist toward the middle and bottom. Distant silhouettes are much less distinct than the crossing.",
        "implementation": "Separate four ink planes with feathered white fog bands and layer-specific value ranges. Fade lower distant culms into paper while retaining dark near silhouettes and playable edges.",
        "check": "Reject equally black distant and near stalks, a hard horizontal fog cutoff or a figure lost against a dark wall."
      },
      "technique": {
        "component": "interface",
        "observation": "Small light marks sit against the dark top area, a short light hint appears below them, and pale circular controls sit near the bottom corners. Exact text and symbols are not reliably legible.",
        "implementation": "Draw original monochrome brush-ring buttons and directional glyphs on canvas, with compact system-font labels backed by a contrasting paper or ink wash. Localize hints to the active input mode and available screen space.",
        "check": "Reject illegible low-contrast text, oversized opaque HUD panels, clipped touch buttons or desktop key prompts remaining as the only guidance on touch."
      }
    }
  },
  "components": {
    "atmosphere": {
      "criterion": "Ink wash and fog separate foreground, middle distance and background.",
      "observation": "Soft pale middle and lower fields separate fading vertical marks from a dense dark upper mass. The opening's right-weighted forest is a brief-driven adaptation.",
      "implementation": "Use generated grayscale paper, pooled-ink stamps and irregular mist masks. Cache four depth planes moving at 0.14, 0.38, 0.72 and 1.16 times camera displacement. Increase surrounding bamboo density and overhead cover as the player enters, retaining luminous gaps.",
      "check": "Reject flat scrolling wallpaper, motionless depth planes, hard gradient bands, grain absent from the white field or fog obscuring the route."
    },
    "figure": {
      "criterion": "Readable pose, limbs and clothing silhouette at game scale.",
      "observation": "A tiny dark humanlike silhouette interrupts the pale lower crossing. Its detailed clothing and limbs are unresolved; the following costume is an original interpretation.",
      "implementation": "Draw an original articulated ink figure with a small head, flared coat, trailing scarf, separate bent arms and alternating legs. Use tapered brush polygons, dark feet and a sparse contact shadow. Keep visual height near 4% of viewport height with a legibility floor on small displays. Animate idle, stride, rise and landing.",
      "check": "Reject a dot, stick placeholder, fused legs throughout walking, floating feet, unchanged airborne pose or an avatar enlarged enough to dominate the opening."
    },
    "forest": {
      "criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes.",
      "observation": "The reference shows close-packed unequal vertical strokes fading into mist beneath a ragged dark crown. Segmentation and leaf anatomy are specified by the brief rather than resolved in the thumbnail.",
      "implementation": "Generate original bamboo assets with seeded clump roots, divergent lean, bowed tapered internodes, double-stroked node rings, narrow highlights, split branchlets and clustered lanceolate leaves. Layer pale distant reedlike marks, washed middle culms, dense dark near clumps and occasional foreground leaves. Keep the first frame's left field open.",
      "check": "Reject bare columns, generic tree trunks, identical stalk spacing, missing visible node collars on near culms, a solid canopy slab or foreground foliage continuously hiding the player."
    },
    "ground": {
      "criterion": "Visible contact with traversable terrain and readable landing edges.",
      "observation": "A thin dark crossing with a rough lower edge anchors the small figure. Sparse vertical supports and pale space underneath separate it from the background.",
      "implementation": "Generate uneven ink ridges and narrow bamboo footbridges with bound ends, broken bristle undersides and sparse support strokes. Derive visible upper contours and collision surfaces from the same world coordinates. Start on an unobstructed pale path, then introduce reachable stepped ledges and one-way crossings inside the forest.",
      "check": "Reject invisible collision shelves, feet visibly above or below the landing line, decorative platforms mistaken for solid ground or jumps that cannot reach a required pickup."
    },
    "interface": {
      "criterion": "Legible illustrated controls and localized hints appropriate for the input device.",
      "observation": "The thumbnail uses unobtrusive top information and bottom-corner circular controls. Exact labels are unresolved.",
      "implementation": "Draw original brush-ring arrow and jump controls with at least 48 CSS-pixel touch targets and safe-area padding. Show 'Gather 5 fallen leaves', an illustrated leaf counter and a concise start hint. Switch between keyboard and touch instructions on actual input, placing contextual jump hints near the first ledge. Reflow title, counter and controls independently of the world camera.",
      "check": "Reject missing objective text, a counter invisible on white or ink, overlapping controls, touch targets covering landings, keyboard-only instructions on touch or a completion state without visible confirmation."
    }
  },
  "approaches": [
    {
      "name": "Seeded brush atlas and cached world chunks",
      "tradeoff": "Generate original brush stamps and reusable bamboo parts at load, then paint deterministic offscreen chunks per depth plane. Bounded caching keeps scrolling latency low and preserves layered wash detail. Chunk seams, resize invalidation and memory budgeting add maintenance work, but no asset pipeline or dependencies are required.",
      "validation": "Inspect opening and forest frames at portrait and landscape sizes for visible repetition, seams and loss of ink detail. Traverse the entire route twice, checking camera smoothness, bounded cache size, all five pickups and deterministic telemetry.",
      "scores": {
        "fidelity": 5,
        "performance": 5,
        "maintainability": 4,
        "delivery": 4
      }
    },
    {
      "name": "Immediate-mode procedural ink scene",
      "tradeoff": "Render visible culms, brush paths, leaves and terrain directly from a seeded scene graph each frame, using only a cached paper texture and small stamp masks. Simpler resizing and fewer cache states reduce maintenance and delivery risk. Dense leaf overdraw raises frame latency on touch devices, forcing lower detail or fewer translucent passes.",
      "validation": "Profile the densest scrolling section on a small viewport, compare silhouette and wash richness against the opening, and reject visible frame stalls, input lag, texture shimmer or reduced canopy density. Run the same traversal and telemetry checks.",
      "scores": {
        "fidelity": 4,
        "performance": 3,
        "maintainability": 5,
        "delivery": 5
      }
    }
  ],
  "execution": {
    "scope": "Disposable repository only, following decision 0001. Do not modify the factory or decision 0012.",
    "entry": "Root index.html with local vanilla JavaScript and CSS, one visible Canvas 2D surface, no build, external resources, runtime dependencies or audio.",
    "assets": "Generate original monochrome brush stamps, paper, bamboo, figure, terrain, leaf collectibles and interface glyphs in code. Use the reference for visual direction, not as a runtime backdrop.",
    "rendering": "Use a fixed seed, an opaque grayscale canvas, equal RGB channels in every paint and a final paper-grain pass. Cap backing resolution for mobile memory. Prepaint the initial visible region before presenting the title; prepare neighboring chunks ahead of camera motion.",
    "layout": "Use a stable world-unit physics scale with a responsive camera viewport. Recompute opening framing, canvas backing dimensions and HUD safe areas on resize without resetting play or changing jump reach. Maintain visible landing previews and sufficient look-ahead in portrait.",
    "game": "Show the playable opening beneath a restrained title. Begin on click, tap, key or start(). Walk into the grove, jump across stepped paths and gather five pale fallen leaves outlined in ink. Update the counter immediately. The fifth leaf reveals a quiet completion message and replay action.",
    "controls": "ArrowLeft/ArrowRight or A/D move; Space, ArrowUp or W jump. Pointer controls support simultaneous movement and jump, pointer capture and cancellation. Clear held input on blur. Preserve the initiating movement or jump when starting.",
    "physics": "Fixed 1/60-second simulation with swept downward landing tests, short jump buffering and coyote time. Use 120 world units/second walking speed, 340 units/second upward launch and 900 units/second squared gravity. Provide at least 360 unobstructed starting units, reachable required rises below 48 units and safe recovery after falls.",
    "telemetry": "Install error counting before initialization. Expose window.__umbral with live started, playerX, playerY, layers, goalTotal, goalCollected and consoleErrors plus idempotent start(). Count console.error calls and uncaught errors without suppressing them. Report four actively rendered parallax planes and initialize the objective at 0/5."
  },
  "validation": {
    "gate": [
      "Serve root index.html over HTTP; wait for the settled title and verify window.__umbral exists with consoleErrors === 0.",
      "Sample rendered canvas pixels on the title, during traversal and at completion; require equal RGB channels throughout.",
      "Call start(), hold ArrowRight for 2.5 seconds and verify playerX increases by more than 40 world units.",
      "From standing, press Space and sample playerY through landing; require departure greater than 10 units and return to the standing value.",
      "Verify layers >= 3 and observe unequal displacement of the four actual depth planes.",
      "Verify goalTotal === 5 and initial goalCollected === 0; collect each leaf once and confirm completion at 5/5."
    ],
    "play": "Complete the route separately with keyboard and multi-touch. Inspect the opening, forest entry, jumping, recovery, completion and replay in narrow portrait and wide landscape. Reject any component failure above. The owner's side-by-side play verdict remains decisive."
  }
}
