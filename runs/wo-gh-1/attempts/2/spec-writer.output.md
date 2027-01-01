{
  "sources": {
    "design/reference/umbral.jpg": {
      "composition": {
        "component": "atmosphere",
        "observation": "The upper third averages roughly 100 brightness while the lower two thirds average 210. A tiny figure occupies a narrow horizontal footing beneath an immense forest.",
        "implementation": "Translate the thumbnail's vertical contrast into an opening with the figure at 23% width, footing at 77% height and a towering bamboo wall beginning near 58% width. Preserve open paper to the left. Extend the canopy overhead as play enters the forest.",
        "check": "Reject if the opening reads as an evenly filled forest, the figure dominates the frame, or the white approach loses its uninterrupted negative space."
      },
      "geometry": {
        "component": "forest",
        "observation": "Long irregular verticals dominate the thumbnail, interrupted by clustered foliage and a thin, nearly horizontal traversable ledge.",
        "implementation": "Construct leaning clumps of segmented, tapered culms with irregular internodes, projecting node rings, angled twigs and pointed leaf sprays. Overlap clumps at different scales and densities.",
        "check": "Reject smooth uninterrupted poles, regular picket spacing, identical clumps, or a canopy without individually readable bamboo leaves at its margins."
      },
      "materials": {
        "component": "atmosphere",
        "observation": "The reference contains mottled pale paper, granular dark masses and broken ink marks. Its measured palette has slight channel differences incompatible with the monochrome brief.",
        "implementation": "Convert reference values to neutral greys. Generate seeded paper fibres, fine grain, pigment pooling and translucent dry-brush gaps using equal RGB channels. Composite grain across the entire canvas.",
        "check": "Reject visible hue, sterile flat white, mechanically smooth ink boundaries, conspicuous repeating texture or grain that obscures the figure."
      },
      "lighting": {
        "component": "atmosphere",
        "observation": "The 3x3 brightness grid is darkest across the top at 99, 105 and 97, with a luminous middle and lower field. Contrast is 67.6. Distant silhouettes dissolve into mist.",
        "implementation": "Use progressively darker washes from distant bamboo to foreground ink. Fade culm bases into irregular low fog and retain pale openings behind the playable route. Concentrate the opening's darkest values on the right.",
        "check": "Reject uniformly black forest interiors, opaque fog hiding landings, or depth planes indistinguishable when movement stops."
      },
      "technique": {
        "component": "forest",
        "observation": "Measured edge density is 0.1499. Fine vertical marks coexist with broad soft washes, diffuse silhouettes and isolated sharp accents.",
        "implementation": "Cache seeded canvas ink passes combining jittered contours, translucent offset washes, tapered broken strokes and sparse sharp node accents. Render overlapping depth tiles with bleed margins.",
        "check": "Reject crisp vector outlines throughout, uniformly blurred vegetation, visible tile seams, or texture that crawls when the camera moves."
      }
    }
  },
  "approaches": [
    {
      "name": "Layered dry-ink atlas",
      "tradeoff": "Generate deterministic overlapping canvas tiles for four independently scrolling depth planes. Cache expensive brushwork and composite moving fog, figure and interface separately. Requires careful tile boundaries and bounded memory.",
      "validation": "Inspect the opening, forest threshold and deepest landing at desktop and touch sizes. Sample canvas channels, track distinct layer displacement, check stable paper grain and run all telemetry scenarios through completion.",
      "scores": {
        "fidelity": 5,
        "performance": 5,
        "maintainability": 4,
        "delivery": 5
      }
    },
    {
      "name": "Live brush field",
      "tradeoff": "Redraw individual procedural bamboo strokes and atmospheric washes every frame. Continuous variation is flexible, but dense foliage increases frame cost and risks temporal shimmer on mobile.",
      "validation": "Compare dense forest frame times and stationary edge stability against the cached approach. Verify monochrome pixels, landing visibility, touch responsiveness and all telemetry scenarios.",
      "scores": {
        "fidelity": 4,
        "performance": 2,
        "maintainability": 3,
        "delivery": 3
      }
    }
  ],
  "components": {
    "atmosphere": {
      "observation": "The anchor separates dark overhead ink, faint distant verticals and pale ground through wash rather than outlined scenery. The brief additionally requires an immense white opening.",
      "implementation": "Use four seeded planes moving at 0.16, 0.38, 0.72 and 1.12 times camera travel. Layer distant grey silhouettes, misted bamboo, dark middle clumps and sparse foreground leaves. Increase canopy coverage and fog overlap with entry distance while preserving a light route.",
      "check": "Reject if three distinct depth rates cannot be seen during travel, if the threshold feels like a flat lateral scroll, or if foreground ink continually hides the player."
    },
    "figure": {
      "observation": "The thumbnail's small dark figure is legible through a forward pose and strong contrast against pale paper. Clothing details are indistinct; silhouette design is a spec inference.",
      "implementation": "Draw a tiny ink traveller approximately 4% of viewport height with a bowed head, short windblown cloak, separated legs and a visible swinging arm. Animate planted walking steps, crouched takeoff and extended landing. Keep a pale wash behind the silhouette inside dense bamboo.",
      "check": "Reject a featureless dot, rigid sliding stance, merging limbs, floating feet or an unreadable silhouette against the forest. Verify sustained rightward travel exceeds 40 world units in 2.5 seconds and a jump exceeds 10 vertical units before returning."
    },
    "forest": {
      "observation": "The anchor's tall grouped lines and dark leaf ceiling produce scale. Explicit segmented bamboo and the right-hand opening wall are brief requirements rather than details established by the thumbnail.",
      "implementation": "Build seeded clusters of differently leaning culms from tapered ink segments with alternating ring lips, uneven highlights and side branches. Aggregate narrow lance-shaped leaves into dense upper masses with ragged silhouettes. Vary grouping, opacity and width by depth.",
      "check": "Reject generic tree trunks, bare rods, evenly repeated node bands, isolated decorative leaf tufts replacing canopy mass, or an opening forest too sparse to feel imposing."
    },
    "ground": {
      "observation": "A narrow dark ledge crosses pale space in the anchor, with a broken brushed underside and strong contact beneath the figure. Traversal layout is a spec inference.",
      "implementation": "Give the white approach a faint continuous ink footing and an obstacle-free initial run. Inside the forest, form staggered brush-edged banks and fallen bamboo platforms with darker walkable lips, washed undersides and contact shadows. Place five collectible white paper cranes along a reachable route, with safe recovery after falls.",
      "check": "Reject invisible collision surfaces, ambiguous landing edges, unreachable cranes, mandatory jumps during the initial movement check, or a jump that fails to settle on its starting footing."
    },
    "interface": {
      "observation": "The thumbnail uses small pale circular controls, fine dark symbols and restrained text. Objective, completion and input-specific instructions are spec inferences.",
      "implementation": "Use a quiet canvas title, a start invitation and the instruction 'Gather five paper cranes'. Show a hand-drawn crane and live 0/5 counter. Present arrow and Space hints for keyboard or illustrated left, right and jump touch targets near the lower corners. End with a still completion inscription and replay action. Support click, tap, key and window.__umbral.start(). Expose live started, playerX, playerY, layers, goalTotal, goalCollected and consoleErrors values from load.",
      "check": "Reject oversized panels, illegible symbols, overlapping touch controls, persistent irrelevant input hints or an objective that requires external explanation. Confirm clean load, zero initial progress, five unique pickups, visible completion and working restart."
    }
  }
}
