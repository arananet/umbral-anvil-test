{
  "sources": {
    "design/reference/umbral.jpg": {
      "composition": {
        "component": "atmosphere",
        "observation": "The dark upper third averages 100 in brightness, while the middle and lower thirds average 209 and 211. A tiny traveler occupies the luminous lower field beneath an immense forest.",
        "implementation": "Preserve the disproportionate scale and quiet negative space. Adapt the vertical reference to the specified opening: place the traveler at 24% width and 78% height, with the forest rising across the rightmost 44%. Let the canopy spread overhead as play advances.",
        "check": "Reject an opening dominated by scenery on the left, a centered oversized traveler, or an interior without a visibly darker overhead canopy."
      },
      "geometry": {
        "component": "forest",
        "observation": "Long, slender vertical marks descend from irregular dark foliage. The gaps, widths and apparent distances vary. Low horizontal structures provide a strong counterpoint.",
        "implementation": "Generate seeded bamboo clumps with divergent lean, tapered internodes, raised paired node rings, fine branches and pointed leaf sprays. Contrast vertical growth with narrow traversable ledges.",
        "check": "Reject evenly spaced poles, uninterrupted smooth shafts, repeated identical crowns or platforms indistinguishable from background strokes."
      },
      "materials": {
        "component": "ground",
        "observation": "The low crossing has a dark broken upper edge, a paler textured body and faint marks underneath. The surrounding field retains visible paper variation.",
        "implementation": "Build landings from overlapping dry-brush strokes with irregular ink deposits, diluted undersides and short support marks. Composite a stationary seeded paper texture across the entire canvas.",
        "check": "Reject flat rectangular platforms, featureless white fills, sharp digital outlines or grain that obscures the foot-to-ground contact."
      },
      "lighting": {
        "component": "atmosphere",
        "observation": "Dark crowns dissolve into pale suspended trunks and distant silhouettes. Measured contrast is 67.6. The supplied palette has slight channel differences despite its grayscale appearance.",
        "implementation": "Translate the reference into equal-channel luminance values only. Separate distant washes, middle bamboo and near ink with translucent white fog, strongest near the ground. Reserve near-black for the traveler and selected foreground accents.",
        "check": "Reject any unequal RGB channels in sampled canvas pixels, uniformly black forest planes, or fog that removes the traveler silhouette."
      },
      "technique": {
        "component": "forest",
        "observation": "The measured edge density of 0.1499 accompanies soft vertical streaks, granular foliage and intermittent fine dark marks rather than continuous hard contours.",
        "implementation": "Rasterize seeded, pressure-varying brush ribbons into cached canvas tiles. Layer offset translucent washes, broken bristle edges, sparse flecks and tapered leaf strokes. Keep texture fixed to its painted surface.",
        "check": "Reject crisp vector repetition, obvious tile seams, uniformly blurred foliage or texture that sparkles while the camera is still."
      }
    }
  },
  "approaches": [
    {
      "name": "Layered ink plates",
      "tradeoff": "Seeded procedural bamboo and brushwork are painted once into bounded offscreen tiles. Four independently scrolling plates preserve detailed ink texture at low frame cost, with additional work to manage tile boundaries.",
      "validation": "Inspect the opening, threshold and deepest grove at desktop and touch sizes. Traverse tile boundaries in both directions, verify distinct parallax rates, sample grayscale pixels and complete the collection route.",
      "scores": {
        "fidelity": 5,
        "performance": 5,
        "maintainability": 4,
        "delivery": 5
      }
    },
    {
      "name": "Live brush field",
      "tradeoff": "Redraw individual culms, leaves and wash strokes every frame for responsive foliage and continuous geometry. Dense overdraw competes with physics and touch responsiveness on smaller devices.",
      "validation": "Measure frame pacing through the densest grove, compare stationary frames for stroke shimmer and confirm that reducing stroke counts does not turn the canopy into sparse linework.",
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
      "observation": "The reference establishes depth through fading ink, suspended mist and a bright lower expanse. The right-hand forest entrance is a spec inference.",
      "implementation": "Use four painted depth planes scrolling at 0.14, 0.36, 0.68 and 1.12 times camera displacement. Progressively reveal distant silhouettes, overlapping culms and overhead foliage beyond the threshold. Keep paper grain screen-fixed and use grayscale washes throughout.",
      "check": "Reject a sideways-moving flat backdrop, a hard transition into darkness, visible repeating tiles or a forest interior with fewer than three distinguishable moving planes."
    },
    "figure": {
      "observation": "The traveler is a compact dark gesture against a pale crossing, with a projecting head covering and a readable forward lean. Jump animation is a spec inference.",
      "implementation": "Draw a small ink traveler with a broad straw hat, separated legs, loose sleeves and a trailing robe hem. Animate planted strides, crouch, ascent and landing. Use a 720-unit logical height, a roughly 30-unit figure, 145-unit-per-second walking speed and a jump apex above 75 units.",
      "check": "Reject a stick figure, merged limbs, sliding feet or disappearance against dark bamboo. After starting, verify ArrowRight for 2.5 seconds advances playerX by over 40 and Space moves playerY by over 10 before returning to standing height."
    },
    "forest": {
      "observation": "Pale distant shafts and dark overlapping foreground vegetation create a tall enclosed grove. Explicit bamboo anatomy and a dense right-hand opening wall are spec requirements.",
      "implementation": "Paint clustered bamboo from subtly bowed tapered segments with alternating node lips, narrow highlights, ink pooling and branch joints. Group lance-shaped leaves into asymmetric sprays and overlapping canopy masses. Vary clump density and value by depth; preserve pale gaps behind the play route.",
      "check": "Reject generic tree trunks, bare poles, evenly repeated nodes, isolated decorative leaves or a transparent opening wall. Inspect both the full composition and individual near-plane culms."
    },
    "ground": {
      "observation": "A narrow horizontal crossing anchors the figure in the reference. A connected platform route and collectible placement are spec inferences.",
      "implementation": "Start with a long level approach on nearly white paper, indicated by sparse contact strokes. Continue into the grove over broken bamboo walkways and low ink ledges. Match collision tops to painted landing edges, provide forgiving jump timing and recover falls at the last safe landing. Place five pale outlined seed pods along the reachable route.",
      "check": "Reject floating feet, invisible collision surfaces, unreachable pods or mandatory jumps during the initial 2.5-second walking check. Complete all five pickups using both keyboard and touch and verify progress survives fall recovery."
    },
    "interface": {
      "observation": "The reference uses tiny upper status marks, a short localized instruction and lightly outlined circular touch controls near the bottom. Title, objective and completion messaging are spec inferences.",
      "implementation": "Use restrained grayscale lettering and hand-inked icons. Show 'Frozen Umbral', 'Gather 5 seed pods' and a start invitation in the opening negative space. Start by key, click, tap or window.__umbral.start(). Show a persistent pod count, keyboard hints for arrows and Space, or thumb-sized touch controls for left, right and jump. Display 'Grove complete' at five. Expose live started, playerX, playerY, layers, goalTotal, goalCollected and consoleErrors through window.__umbral from load. Implement in root index.html with local vanilla JavaScript and canvas only.",
      "check": "Reject illegible hints, oversized panels, touch controls covering landings, missing completion feedback or controls that require a second start gesture. Serve over HTTP without network dependencies; verify zero console errors, four reported layers, initial progress 0/5, programmatic and manual starts, simultaneous touch movement and jump, and final progress 5/5."
    }
  }
}
