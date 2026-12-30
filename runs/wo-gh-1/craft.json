{
  "sources": {
    "design/reference/umbral.jpg": {
      "composition": {
        "component": "atmosphere",
        "observation": "The upper third averages 100 brightness against roughly 210 below. A tiny figure and narrow ground line occupy a broad field of pale mist.",
        "implementation": "Preserve the reference's vertical weight and silence, shifting the dense forest to the right for the specified opening. Place the figure near 29% width and 76% height.",
        "check": "Reject if the opening fills the left clearing with foliage, enlarges the figure into a focal portrait or loses the dark canopy against pale ground."
      },
      "geometry": {
        "component": "forest",
        "observation": "Tall narrow verticals descend from an irregular canopy. Uneven spacing and overlapping silhouettes suggest considerable depth.",
        "implementation": "Build seeded bamboo clumps with leaning tapered internodes, dark joint lips, pale node seams, branching twigs and clustered lance-shaped leaves.",
        "check": "Reject smooth uninterrupted poles, evenly spaced pickets, repeated identical clumps or a canopy without identifiable leaf silhouettes."
      },
      "materials": {
        "component": "ground",
        "observation": "The landing surface has a dark broken upper stroke, a quieter underside and soft surrounding wash. The pale field retains fine texture.",
        "implementation": "Paint collision-aligned ledges with irregular bristle strokes, dry gaps, feathered undersides and sparse grass. Composite monochrome paper grain across the entire frame.",
        "check": "Reject clean rectangular platforms, uniformly blank paper, noisy landing edges or visible gaps beneath planted feet."
      },
      "lighting": {
        "component": "atmosphere",
        "observation": "The measured middle row is 212, 211, 204 and the bottom row 209, 216, 207. Distant verticals dissolve into a bright lower mist rather than casting hard shadows.",
        "implementation": "Use neutral luminance only, progressively lighter distant ink and overlapping translucent white fog bands. Fade distant culm bases toward the paper while retaining near silhouettes.",
        "check": "Reject tinted pixels, equally dark depth planes, opaque fog hiding the route or a uniformly dark forest floor."
      },
      "technique": {
        "component": "interface",
        "observation": "Small pale markings sit against the canopy; faint circular controls occupy the lower margin. The reference's 0.1499 edge density favors selective detail.",
        "implementation": "Use restrained hand-drawn control rings, simple ink symbols and compact high-contrast text. Keep most fine edges in foliage and ground strokes, not interface decoration.",
        "check": "Reject glossy buttons, large opaque panels, unreadable labels or controls overlapping the figure and landing route."
      }
    }
  },
  "approaches": [
    {
      "name": "Layered dry-brush scroll",
      "tradeoff": "Seeded offscreen canvas tiles preserve detailed bamboo and stable ink texture while amortizing drawing cost. Tile overlap and cache bounds require care.",
      "validation": "Inspect the clearing, threshold and deepest grove at desktop and touch sizes. Verify seamless scrolling, distinct layer motion, stable grain, readable jumps and the complete collection route. Run all telemetry and canvas checks.",
      "scores": {
        "fidelity": 5,
        "performance": 5,
        "maintainability": 4,
        "delivery": 5
      }
    },
    {
      "name": "Live ink garden",
      "tradeoff": "Redrawing procedural brush geometry each frame allows individually responsive foliage, but repeated translucent strokes increase frame cost and risk distracting shimmer.",
      "validation": "Compare stationary and moving frames for flicker, inspect node and canopy detail under motion, measure touch responsiveness in dense sections and run the same completion and telemetry checks.",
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
      "observation": "The thumbnail separates a near-black crown from ghostly verticals and luminous open paper. The brief requires this depth to unfold during play.",
      "implementation": "Scroll four seeded ink planes at 0.16, 0.38, 0.68 and 1.12 times camera travel. Separate them with graded wash and fog. Progressively bring the canopy overhead as the player enters. Apply fixed subtle paper grain last.",
      "check": "Reject if distant and near marks travel together, the forest appears to slide as one sheet, the clearing lacks negative space or the interior loses pale breathing room."
    },
    "figure": {
      "observation": "The reference figure is a small dark gesture against pale mist, with a readable forward inclination. Detailed clothing is a spec inference.",
      "implementation": "Draw a compact head, loose short cloak, trailing hem and separated articulated limbs in dense ink at roughly 4% of viewport height. Animate planted strides, jump tuck and landing compression. Preserve a pale local backdrop.",
      "check": "Reject an indistinct dot, oversized hero, fused limbs, skating feet or a silhouette that disappears against foreground bamboo."
    },
    "forest": {
      "observation": "The reference uses a dense overhead mass and slender staggered verticals. Explicit bamboo anatomy and the right-hand opening wall come from the brief.",
      "implementation": "Start the wall near 58% viewport width, with isolated fringe leaves reaching into the clearing. Cache overlapping clumps of varied-width segmented culms, offset nodes, split brush edges and layered leaf sprays. Reserve the darkest ink for near clusters.",
      "check": "Reject if the first frame reads as generic woodland, repeated bare rods or an evenly distributed forest. Inside, require visible node rings, branching leaves and differentiated clump depths."
    },
    "ground": {
      "observation": "A narrow horizontal ink stroke anchors the figure above the pale lower margin. Traversal beyond that surface is a spec inference.",
      "implementation": "Use a continuous opening runway followed by staggered low terraces and recoverable lower paths. Derive brush-painted tops and foot collisions from the same geometry. Use 160 world units per second, a 72-unit jump apex and forgiving landing widths. Place five collectible white paper cranes with dark outlines along the route.",
      "check": "Reject floating feet, deceptive painted ledges, unreachable cranes or mandatory blind drops. Confirm uninterrupted initial travel exceeds 40 units in 2.5 seconds and a standing jump rises over 10 units before returning."
    },
    "interface": {
      "observation": "The thumbnail keeps status information small and touch controls low. The title, countable objective and completion message are spec inferences.",
      "implementation": "Show 'UMBRAL' and 'Gather five paper cranes' in the clearing with a device-appropriate start hint. During play retain a crane glyph and collected/5 counter. Show arrow and Space hints for keyboard or illustrated left, right and jump rings for touch. Start by key, click, tap or window.__umbral.start(). Finish with 'Five cranes gathered' and a replay action.",
      "check": "Reject if the objective is unclear before movement, the counter obscures scenery, touch cannot move and jump together or completion fails to appear. Verify live started, playerX, playerY, layers, goalTotal, goalCollected and consoleErrors values from clean load through replay; require zero errors, four moving layers and an initial count of 0/5."
    }
  }
}
