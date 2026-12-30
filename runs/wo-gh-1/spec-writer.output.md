{
  "sources": {
    "design/reference/umbral.jpg": {
      "composition": {
        "component": "atmosphere",
        "observation": "The upper third is dark and crowded; the lower two thirds dissolve into pale open paper. A tiny figure occupies a narrow horizontal ledge near the bottom.",
        "implementation": "Preserve the vertical contrast and scale disparity. Adapt the opening to the brief: place the figure at 27% width and 76% height, with a towering bamboo boundary beginning near 58% width. Carry the overhead darkness across the frame as the player enters.",
        "check": "Reject an opening with a centered hero, evenly distributed trees, insufficient white foreground or a forest that reads as a distant backdrop rather than an immense boundary."
      },
      "geometry": {
        "component": "forest",
        "observation": "Long, closely spaced vertical strokes of unequal width descend from a ragged canopy. Fainter stems overlap behind darker ones. The low platform supplies a strong horizontal counterpoint.",
        "implementation": "Generate seeded clumps of leaning, tapered culms from irregular internodes with dark paired node rims, pale collars and branching lanceolate leaf clusters. Vary spacing, thickness and occlusion by depth.",
        "check": "Reject smooth uninterrupted poles, regular fence spacing, identical repeating clumps, missing node rings or a canopy composed of round blobs."
      },
      "materials": {
        "component": "atmosphere",
        "observation": "Dark fibrous marks bleed into mottled light paper. The supplied palette has slight channel differences despite its grayscale appearance; contrast is 67.6.",
        "implementation": "Interpret reference values as luminance only. Composite grayscale dry-brush gaps, diluted underpainting, pooled ink edges and fine seeded paper grain over the entire canvas, including the white field.",
        "check": "Reject unequal RGB channels, flat digital white expanses, uniform noise obscuring the figure, crisp geometric contours or solid featureless black masses."
      },
      "lighting": {
        "component": "atmosphere",
        "observation": "The brightness grid is 99,105,97 across the top, 212,211,204 through the middle and 209,216,207 below. Darkness is overhead; luminous fog erases distant detail.",
        "implementation": "Use the interior as the closest tonal match to the grid. Fade distant culms toward paper with vertically graduated wash, retain midground silhouettes and reserve near-black for foreground accents. Keep the opening's left side brighter per brief.",
        "check": "Reject an interior whose upper band is as bright as the ground, whose planes have equal contrast, or whose fog hides landing edges and the player."
      },
      "technique": {
        "component": "forest",
        "observation": "The thumbnail combines fine broken vertical marks with soft irregular canopy edges and sparse flecks. Measured edge density is 0.1499; detail is concentrated rather than uniformly distributed.",
        "implementation": "Cache seeded raster ink passes on offscreen canvases. Layer translucent wobbling brush ribbons, stippled leaf sprays and sparse dry-brush scratches. Move four independently painted planes at distinct camera rates.",
        "check": "Reject crawling procedural noise, visible tile seams, mechanically sharp silhouettes, uniform detail across the white field or layers that appear locked together during walking."
      }
    }
  },
  "approaches": [
    {
      "name": "Layered ink scroll",
      "tradeoff": "Seeded, cached canvas paintings preserve intricate brushwork and stable grain while keeping per-frame work low. Requires careful chunk overlap and cache management.",
      "validation": "Inspect opening, threshold and interior frames at desktop and phone sizes; traverse chunk boundaries in both directions; verify grayscale pixels, independent layer displacement and a complete collectible route.",
      "scores": {
        "fidelity": 5,
        "performance": 5,
        "maintainability": 4,
        "delivery": 5
      }
    },
    {
      "name": "Live brush theatre",
      "tradeoff": "Redraw individual procedural strokes and leaf clusters every frame for flexible deformation and wind. Simpler scene storage, but dense foliage increases rendering cost and risks shimmer.",
      "validation": "Compare stationary frame stability, canopy detail, touch responsiveness and frame pacing during continuous movement through the densest forest section.",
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
      "observation": "The reference uses pale mist between dark hanging foliage and the ground. The brief additionally requires a transition from exposed white space into layered forest depth.",
      "implementation": "Use the layered ink scroll approach. Paint distant mist stems, rear grove, middle grove and foreground bamboo at camera factors 0.18, 0.42, 0.72 and 1.12. Interleave translucent grayscale fog and increase overhead coverage through the threshold. Apply fixed paper grain last. Keep all rendering local to vanilla canvas.",
      "check": "Reject a flat lateral pan, abrupt exposure changes, visible cache seams, tinted pixels or foreground occlusion that makes the route unreadable. Verify four visibly distinct displacements and matching live telemetry."
    },
    "figure": {
      "observation": "The small dark figure is readable against pale paper through a forward pose, separated limbs and a compact clothing silhouette. Its scale emphasizes the forest.",
      "implementation": "Draw a small ink traveler about 4% of viewport height with a bowed head, short cloak, trailing hem and articulated legs. Animate stride from distance traveled, tuck legs during jumps and settle on landing. Preserve a pale local wash behind the silhouette in dark areas.",
      "check": "Reject a dot-like or oversized avatar, fused legs throughout walking, sliding feet or lost silhouette. Holding right for 2.5 seconds must advance over 40 world units; Space must produce a visible rise over 10 units and return to standing height."
    },
    "forest": {
      "observation": "The reference has a dense upper mass and overlapping slender stems fading into mist. Explicit segmented bamboo and a right-hand opening wall are brief requirements.",
      "implementation": "Build staggered clumps with shared root origins, varied culm lean, tapered internodes, offset node lips and fine side branches. Paint overlapping pointed leaves in directional sprays over layered canopy washes. Cache deterministic overlapping world chunks; leave irregular light channels through the interior.",
      "check": "Reject generic tree trunks, bare rods, cloned leaf fans, evenly spaced nodes across neighboring culms or a detached canopy. At the threshold, verify that multiple clumps and node rings remain distinguishable at play scale."
    },
    "ground": {
      "observation": "A thin dark ledge anchors the figure above pale space, with broken brush edges and short supports. Traversable interior terrain is inferred from the game brief.",
      "implementation": "Begin on a long uninterrupted paper bank, then introduce staggered ink-washed earth shelves and bamboo footbridges. Draw firm dry-brush landing lips, faint undersides and contact shadows from the collision geometry. Place five pale outlined leaf seals along a reachable route with forgiving jumps, coyote time and safe recovery.",
      "check": "Reject floating feet, invisible collision boundaries, platforms indistinguishable from background marks, blocked initial walking or unreachable seals. Complete the route using both keyboard and touch; verify exactly five unique pickups and a completion state."
    },
    "interface": {
      "observation": "The reference uses restrained upper text and small circular illustrated controls near the bottom. The game brief requires an explicit objective, progress and device-appropriate input hints.",
      "implementation": "Use a quiet 'Umbral' start inscription and 'Gather 5 leaf seals' with a drawn leaf and live count. Show keyboard hints for arrows and Space or thumb-sized ink-ring left, right and jump controls for touch. Start on click, tap, key or window.__umbral.start(). Finish with a restrained completion inscription and replay action. Expose live started, playerX, playerY, layers, goalTotal, goalCollected and consoleErrors from load.",
      "check": "Reject oversized overlays, low-contrast instructions, touch controls covering landing targets or an unexplained objective. Verify clean load with zero errors, initial 0/5 progress, all start paths, simultaneous touch movement and jump, accurate live telemetry and completion at 5/5."
    }
  }
}
