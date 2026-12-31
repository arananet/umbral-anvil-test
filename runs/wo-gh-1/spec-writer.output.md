{
  "sources": {
    "design/reference/umbral.jpg": {
      "composition": {
        "component": "atmosphere",
        "observation": "The upper third is dark (99–105 brightness), while the middle and lower thirds are spacious and pale (204–216). A tiny traveler occupies a narrow ground line beneath immense vertical growth.",
        "implementation": "Preserve the scale contrast and pale lower field. Per the brief, shift the opening forest mass to the right, leaving uninterrupted paper around the traveler on the left. Let the canopy spread overhead during entry.",
        "check": "Reject an opening with evenly distributed bamboo, a centered hero, a filled white field or insufficient contrast between the canopy and ground."
      },
      "geometry": {
        "component": "forest",
        "observation": "Long, closely spaced verticals descend from an irregular canopy. Their widths, spacing, opacity and visible lengths vary. The ground provides a strong horizontal counterpoint.",
        "implementation": "Generate seeded clumps of leaning, tapered bamboo with distinct internodes, swollen node rings, branching joints and pointed leaf sprays. Vary clump density and interrupt silhouettes with fog.",
        "check": "Reject repeated picket spacing, smooth uninterrupted poles, uniform heights, generic tree crowns or a canopy detached from its culms."
      },
      "materials": {
        "component": "forest",
        "observation": "The reference combines dark granular foliage, translucent vertical washes and a mottled pale field. Measured edge density is 0.1499; detail is concentrated rather than evenly scattered.",
        "implementation": "Build cached ink surfaces from irregular brush ribbons, translucent overlapping washes, dry-brush gaps and seeded grain. Convert all tonal choices to equal RGB channels rather than copying the measured palette's slight tint.",
        "check": "Reject colored pixels, flat solid fills, hard geometric outlines, uniformly noisy paper or foliage that reads as a repeated stamp."
      },
      "lighting": {
        "component": "atmosphere",
        "observation": "Dark overhead foliage dissolves into luminous low mist. Distant silhouettes remain visible through the pale middle distance. Measured contrast is 67.6.",
        "implementation": "Use four independently scrolling depth planes with progressively lighter ink in the distance. Apply uneven white washes between planes and reserve near-black for foreground accents, the traveler and landing edges.",
        "check": "Reject equally dark planes, an opaque fog blanket, a muddy gray opening or a traveler lost against the interior forest."
      },
      "technique": {
        "component": "figure",
        "observation": "The traveler is a small dark gesture against a pale interval, with a distinct head, angled body and separated legs. The surrounding marks are soft and irregular.",
        "implementation": "Animate a compact articulated brush silhouette with a bowed head, short cloak, trailing hem and alternating limbs. Use planted feet and a broken ink contact shadow rather than a bounding-box sprite.",
        "check": "Reject a featureless dot, oversized avatar, rigid sliding pose, floating feet or limbs that merge into the ground at normal play scale."
      }
    }
  },
  "approaches": [
    {
      "name": "Layered ink scroll",
      "tradeoff": "Seeded Canvas 2D brushwork cached in overlapping world tiles preserves fine bamboo detail and stable paper texture while keeping movement inexpensive. Requires careful tile margins and cache bounds.",
      "validation": "Compare opening, threshold and interior frames at desktop and phone sizes. Traverse tile seams in both directions, inspect node rings and leaf masses, verify four distinct scroll rates and run all six deterministic scenarios.",
      "scores": {
        "fidelity": 5,
        "performance": 5,
        "maintainability": 4,
        "delivery": 5
      }
    },
    {
      "name": "Live wash drawing",
      "tradeoff": "Redrawing individual culms, leaves and layered washes each frame supports continuously changing brushwork, but dense canopy detail competes with animation time and risks distracting shimmer.",
      "validation": "Measure frame stability through the densest grove on touch and desktop layouts. Compare stationary frames for flicker and moving frames for lost texture, then run all six deterministic scenarios.",
      "scores": {
        "fidelity": 4,
        "performance": 2,
        "maintainability": 4,
        "delivery": 3
      }
    }
  ],
  "components": {
    "atmosphere": {
      "observation": "The anchor's strongest spatial cue is the transition from dark upper foliage through receding vertical washes to pale ground. The right-heavy opening is a brief-driven adaptation.",
      "implementation": "Use distant haze, far bamboo, middle clumps and near ink screens at camera factors 0.14, 0.36, 0.68 and 1.12. Increase overhead coverage and foreground framing with travel. Composite subtle stationary grayscale paper grain across the entire canvas.",
      "check": "Reject if three planes cannot be distinguished in motion, fog obscures the route, entering feels like sliding a single backdrop or paper grain crawls with the camera."
    },
    "figure": {
      "observation": "The small traveler remains recognizable through posture and strong local contrast rather than facial detail.",
      "implementation": "Keep the standing figure approximately 4–5% of viewport height with a minimum readable size. Draw a dark head, tapered cloak, bent arms and separated feet. Animate idle, stride, takeoff, airborne and landing poses with a pale local wash behind dark crossings.",
      "check": "Reject if facing direction, foot placement or jump state is ambiguous, if the figure dominates the opening, or if it disappears behind foreground strokes."
    },
    "forest": {
      "observation": "Dense fine verticals and a broken dark crown dominate the anchor. Explicit segmented bamboo anatomy and a towering right-hand entrance are brief requirements.",
      "implementation": "Place the first dense clump near the right third of the opening. Draw multiple culms per root cluster with staggered joints, alternating branch elbows, narrow highlights and dark ring lips. Layer lance-shaped leaves into irregular canopy masses with small paper gaps.",
      "check": "Reject if the opening lacks a clear white-to-forest threshold, nearby culms lack readable nodes, foliage resembles generic blobs or repeated clumps reveal the tile grid."
    },
    "ground": {
      "observation": "The anchor uses a thin dark horizontal landing surface with a broken underside and a faint wash below. Interior traversal is inferred from the brief.",
      "implementation": "Begin with a long, unobstructed pale approach and a sparse contact stroke. Continue into stepped ink banks and split-bamboo walkways with dark brush tops, frayed undersides and pale gaps. Match collision surfaces to drawn tops and provide forgiving jumps and safe recovery.",
      "check": "Reject floating feet, invisible collision edges, unreachable pickups, ambiguous decorative platforms or an obstruction during the initial 2.5-second rightward walk. Verify a standing jump rises more than 10 world units and returns."
    },
    "interface": {
      "observation": "The anchor places small status marks above the scene and restrained circular illustrated controls below. The objective and completion treatment are brief-driven additions.",
      "implementation": "Use a quiet ink title, a start invitation and the instruction 'Gather 5 ink leaves'. Show a leaf glyph and live count throughout play. Present keyboard hints near the lower margin or thumb-sized translucent brush circles for touch, with left, right and jump glyphs. End with a completion inscription and replay action.",
      "check": "Reject unreadable text, controls covering the traveler or landing edges, desktop hints on touch-only layouts, an unexplained counter or an unacknowledged final pickup. Verify click, tap, key and programmatic start; confirm the live telemetry begins at zero collected with no console errors."
    }
  }
}
