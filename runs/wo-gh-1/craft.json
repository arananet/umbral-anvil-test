{
  "sources": {
    "design/reference/umbral.jpg": {
      "composition": {
        "component": "atmosphere",
        "observation": "The portrait thumbnail places a tiny dark figure near the lower third horizontally and roughly three quarters down the frame. A dark upper band gives way to a broad pale field. The measured upper row is 99,105,97 versus 209,216,207 below.",
        "implementation": "Use the thumbnail's scale contrast and vertical value hierarchy. Adapt its surrounding forest to the specified opening: place the figure at 27% width, feet at 76% height, with the dense forest beginning near 58% width and white paper extending uninterrupted to the left. Restore the overhead canopy as play enters the forest.",
        "check": "Reject an opening with a centered hero, uniformly filled background, small isolated trees or no substantial white approach. Inside the forest, reject a canopy no darker than the ground."
      },
      "geometry": {
        "component": "forest",
        "observation": "Numerous thin, predominantly vertical forms descend from the dark upper mass. They vary in width, spacing, darkness and visible length. Horizontal ground strokes contrast with this rhythm. Individual bamboo nodes are not reliably resolved at thumbnail scale.",
        "implementation": "Generate seeded clumps of tapered, slightly leaning culms using irregular ink polygons, alternating segment widths, paired node rings, branching twigs and clustered lanceolate leaves. Break the vertical rhythm with uneven clump gaps and overlapping canopy silhouettes.",
        "check": "Reject evenly spaced smooth poles, generic branching trees, repeated identical crowns or culms lacking visible segment joints at play resolution."
      },
      "materials": {
        "component": "atmosphere",
        "observation": "The light field is mottled rather than flat. Dark forms have irregular, softened boundaries and translucent streaks. The supplied palette measurements contain small channel differences despite the visually restrained image.",
        "implementation": "Use only equal-channel grayscale values. Generate local seeded paper fibers, fine grain, dry-brush gaps and diluted ink halos on offscreen canvases. Composite a subtle page-fixed grain over the entire frame, including the interface.",
        "check": "Reject colored pixels, perfectly flat white expanses, hard geometric outlines or grain strong enough to obscure the figure."
      },
      "lighting": {
        "component": "atmosphere",
        "observation": "The darkest values gather overhead and around the figure and ledge. Vertical forms become faint in the luminous lower field; distant silhouettes remain visible through pale haze.",
        "implementation": "Paint four value-separated forest planes with increasing foreground contrast. Apply grayscale vertical wash masks between planes and preserve bright fog behind the playable silhouette. Use the measured contrast of 67.6 as a tonal reference, not a requirement to tint the frame.",
        "check": "Reject equally black depth planes, opaque fog hiding the route, a flat gray background or a figure disappearing into the forest."
      },
      "technique": {
        "component": "ground",
        "observation": "A narrow irregular dark horizontal ledge carries the figure, with a lighter parallel mark beneath. Small scattered ink marks interrupt the surrounding wash. Pale circular control marks sit near the bottom.",
        "implementation": "Build traversable edges from layered, broken brush strokes with a diluted underside and sparse ink flecks. Draw original thin-ring control glyphs with the same brush system. Keep collision surfaces aligned to the dark upper strokes.",
        "check": "Reject solid rectangular platforms, floating feet, indistinguishable landing edges or modern filled control panels that dominate the paper."
      }
    }
  },
  "components": {
    "atmosphere": {
      "criterion": "Ink wash and fog separate foreground, middle distance and background.",
      "observation": "The reference transitions from a charcoal upper canopy through translucent vertical washes into a luminous, textured lower field.",
      "implementation": "Create original procedural grayscale paper and wash assets in cached canvas tiles. Layer distant silhouettes, pale bamboo, dark middle clumps and near ink foliage at camera factors 0.16, 0.38, 0.72 and 1.12. Vary fog opacity by depth and forest entry.",
      "check": "Reject a flat scrolling wallpaper, visible tile seams, colored wash, or four planes that cannot be distinguished during a sustained walk."
    },
    "figure": {
      "criterion": "Readable pose, limbs and clothing silhouette at game scale.",
      "observation": "The thumbnail shows a very small dark figure standing on the ledge. Its head and body read separately against the pale field; fine clothing details are unresolved.",
      "implementation": "Draw an original articulated ink silhouette with a small head, bent sleeves, tapering coat hem, separated legs and trailing scarf. Animate planted-foot walking, jump compression and airborne extension. Preserve a roughly 4% viewport-height silhouette with a minimum readable CSS size and a pale backdrop.",
      "check": "Reject a dot, stick placeholder, rigid sliding sprite, merged legs throughout the walk cycle or a figure enlarged enough to erase the forest's scale."
    },
    "forest": {
      "criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes.",
      "observation": "The thumbnail shows a dense overhead mass and many attenuated vertical forms receding through mist. Explicit bamboo segmentation is a specification-driven detail rather than a confirmed thumbnail observation.",
      "implementation": "Generate reusable seeded canvas assets for 3-8 culm clumps. Assemble tapered internodes with offset collars, rough ink edges, sparse side branches and pointed leaf sprays. Combine broad washed canopy masses with sharper foreground leaves; vary scale and inclination per plane.",
      "check": "Reject bare poles, continuous smooth trunks, obvious copied clumps, a missing canopy or an opening where the forest fails to form an immense dark wall on the right."
    },
    "ground": {
      "criterion": "Visible contact with traversable terrain and readable landing edges.",
      "observation": "A dark narrow ledge supports the small figure above a lighter broken parallel stroke. A gap and another dark edge appear toward the right.",
      "implementation": "Generate ink ledges from the same world-space segments used by collision. Add irregular upper lips, feathered undersides, contact shadows and occasional cut bamboo supports. Place raised traversable shelves beyond the opening approach, with a safe lower return route.",
      "check": "Reject feet sinking or hovering, cliffs indistinguishable from mist, decorative strokes mistaken for platforms or jumps impossible at the configured speed and gravity."
    },
    "interface": {
      "criterion": "Legible illustrated controls and localized hints appropriate for the input device.",
      "observation": "Small marks occupy the upper corners, a slender line of text appears beneath them, and pale circular illustrated controls sit along the bottom. The exact reference wording is not reliably legible.",
      "implementation": "Draw original ink-ring arrows and a jump glyph on canvas. Show a compact title, 'Gather 5 ink leaves', and a live leaf counter. Use keyboard hints on keyboard input and thumb-sized touch rings on touch input. Select short English or Chinese strings from a local dictionary using browser language, with English fallback. Reflow labels and hit targets within safe margins.",
      "check": "Reject unreadable counters, guessed reference text, keyboard-only touch instructions, controls covering the figure, overlapping labels in portrait or touch targets smaller than 44 CSS pixels."
    }
  },
  "approaches": [
    {
      "name": "Seeded ink atlas with layered canvas compositor",
      "tradeoff": "Generate original brush, bamboo, canopy and paper tiles once, then composite visible tiles with four camera transforms. Cached drawing minimizes movement latency and permits richer ink detail. Initial generation and bounded tile-cache management add moderate complexity, but one renderer and shared terrain data keep delivery practical.",
      "validation": "Measure first-frame generation and sustained scrolling on desktop and touch layouts. Check tile boundaries, grayscale pixels, independently moving silhouettes, forest-entry contrast and figure readability. Exercise the complete objective and telemetry gate after a fresh HTTP load.",
      "scores": {
        "fidelity": 5,
        "performance": 5,
        "maintainability": 4,
        "delivery": 4
      }
    },
    {
      "name": "Immediate-mode procedural brush renderer",
      "tradeoff": "Store seeded world geometry and redraw visible culms, leaves, terrain and washes directly each frame, caching only paper grain. Fewer asset-cache rules simplify maintenance and delivery, but repeated brush paths increase frame latency on mobile and may require reduced canopy density or softer detail budgets.",
      "validation": "Profile dense forest frames during continuous movement and multi-touch jumping. Compare full-density and reduced-detail rendering for lost nodes, canopy gaps, jitter and input delay. Run the same grayscale, objective and telemetry checks across viewport sizes.",
      "scores": {
        "fidelity": 4,
        "performance": 3,
        "maintainability": 5,
        "delivery": 5
      }
    }
  ],
  "delivery": {
    "scope": "Only this disposable repository under decision 0001. Do not modify Astra factory routing or decision 0012.",
    "entry": "Root index.html with local vanilla JavaScript and CSS. No build, runtime dependencies, external fonts, network assets or audio requirements.",
    "assets": "Original deterministic canvas-generated artwork. Use the reference for visual direction, not as a stretched background or runtime dependency.",
    "layout": "Use a responsive full-viewport canvas, capped device-pixel ratio and stable world units. Recompute camera framing and interface placement on resize without resetting progress, moving collision surfaces or changing jump physics."
  },
  "play": {
    "start": "Render the finished opening immediately with a restrained title and objective. Click, tap, key or idempotent window.__umbral.start() begins play. Preserve the initiating movement or jump input.",
    "movement": "Fixed-step physics with left/right arrows or A/D, Space or Up to jump, and simultaneous pointer-held direction and jump controls. Use 145 world units per second, jump impulse 340 and gravity 850. Keep the first 420 units level and unobstructed.",
    "route": "Walk from open paper into increasingly layered bamboo. Traverse low shelves and short gaps with a forgiving lower path, buffered jumps and brief coyote time. Keep required rises below 50 units and gaps below 75 units.",
    "objective": "Collect five distinct pale ink-leaf seals outlined against contrasting washes along the forest route. Display collected/5 from the start, mark each pickup once and show a quiet completion inscription with replay when all five are collected.",
    "depth": "Track the player with a smooth horizontal camera. Reveal staggered clumps and progressively overhead foliage while retaining pale pockets behind the route. Keep foreground occlusion away from the player and collectible silhouettes."
  },
  "verification": {
    "telemetry": "Install error counting before initialization. Expose window.__umbral with live started, playerX, playerY, layers, goalTotal, goalCollected and consoleErrors values plus start(). Count console.error calls and uncaught failures without double-counting. Initialize layers=4, goalTotal=5 and goalCollected=0.",
    "gate": [
      "Serve the root over HTTP and verify a settled canvas, telemetry presence and zero console errors.",
      "Sample rendered canvas pixels in title, forest and completion states; require equal RGB channels within ink tolerance.",
      "Start programmatically, hold ArrowRight for 2.5 seconds and verify playerX increases by more than 40.",
      "Press Space from standing, verify playerY changes by more than 10 and returns to the same standing level.",
      "Verify layers is at least 3 and confirm distinct plane displacement during actual camera movement.",
      "Verify positive goalTotal, zero initial progress, exactly one increment per pickup and completion after the fifth."
    ],
    "playReview": "Play from title to completion using keyboard and touch independently in portrait and landscape. Inspect opening scale, ink texture, bamboo anatomy, landing readability, input responsiveness and depth during entry. Reject placeholder rendering even if telemetry passes.",
    "acceptance": "Automated checks and panel review provide evidence; the owner's side-by-side play verdict remains decisive. Record failed gates or reviews as failures without manual rescue."
  }
}
