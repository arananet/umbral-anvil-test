{
  "sources": {
    "design/reference/umbral.jpg": {
      "composition": {
        "component": "atmosphere",
        "observation": "The dark upper third averages about 100 brightness against roughly 210 below. A tiny figure and narrow landing occupy the lower quarter amid expansive pale fog.",
        "implementation": "Translate the vertical contrast into a right-weighted bamboo wall for the opening. Place the figure near 28% width and 76% height, leaving the left field predominantly white. Extend the canopy overhead as play advances.",
        "check": "Reject an opening dominated by evenly distributed trees, a centered oversized figure, or dark scenery filling the white approach."
      },
      "geometry": {
        "component": "forest",
        "observation": "Long vertical strokes vary in width, spacing and visibility. Overlapping foliage breaks the upper silhouettes, while distant stems dissolve toward the ground.",
        "implementation": "Generate seeded, slightly leaning bamboo clumps with tapered internodes, irregular raised node rings, branching twigs and clustered lanceolate leaves. Vary density by depth and height.",
        "check": "Reject parallel uniform poles, smooth uninterrupted trunks, repeated identical clumps or a canopy without individually readable leaf sprays."
      },
      "materials": {
        "component": "ground",
        "observation": "The landing has a dark broken lip, lighter internal strokes and soft ink bleeding beneath it. Surrounding paper remains visibly mottled rather than flat white.",
        "implementation": "Build traversable ledges from layered dry-brush strokes over translucent washes. Add sparse broken fibers and a soft underside bloom while keeping the collision surface visually continuous.",
        "check": "Reject crisp rectangular platforms, uniformly solid black fills, detached feet or texture that obscures landing edges."
      },
      "lighting": {
        "component": "atmosphere",
        "observation": "Measured contrast is 67.6. Dark canopy ink recedes through intermediate greys into luminous mist without an obvious directional light source. The measured palette has slight channel differences.",
        "implementation": "Use luminance only, with equal RGB channels throughout. Separate near-black foreground ink, middle grey stems and pale distant washes using depth-dependent opacity and irregular vertical fog gradients.",
        "check": "Reject any visible hue, uniformly dark depth planes, hard horizontal fog bands or a featureless white background inside the forest."
      },
      "technique": {
        "component": "forest",
        "observation": "Edge density of 0.1499 accompanies concentrated fine canopy marks, broken vertical ink trails and broad low-detail areas of mist.",
        "implementation": "Cache seeded canvas brushwork in overlapping world-space tiles. Combine jittered stroke boundaries, translucent offset passes, granular omissions and a subtle full-frame paper grain.",
        "check": "Reject mechanically sharp outlines, conspicuous tile seams, evenly distributed noise, shimmering regenerated strokes or photographic blur replacing brush detail."
      }
    }
  },
  "approaches": [
    {
      "name": "Layered ink scroll",
      "tradeoff": "Seeded procedural bamboo and wash tiles require careful cache management but preserve intricate brushwork, stable paper texture and responsive traversal without external assets.",
      "validation": "Inspect the opening, forest threshold, deepest platform and completion frame at desktop and portrait sizes. Verify tile continuity, monochrome pixels, distinct layer displacement, clean telemetry and a complete keyboard and touch playthrough.",
      "scores": {
        "fidelity": 5,
        "performance": 5,
        "maintainability": 4,
        "delivery": 5
      }
    },
    {
      "name": "Live brush simulation",
      "tradeoff": "Redrawing individual pressure-sensitive strokes and diffusion particles each frame permits organic variation but increases CPU cost, temporal instability and the risk of obscuring gameplay silhouettes.",
      "validation": "Compare stationary frame stability, dense-canopy frame cost, jump responsiveness and landing readability against the cached approach on narrow and wide canvases.",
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
      "observation": "The anchor creates distance through dark upper ink, pale suspended mist and vertical forms fading into paper. The right-weighted opening is a brief-driven adaptation.",
      "implementation": "Render four independently scrolling planes at camera factors 0.16, 0.38, 0.70 and 1.12 around a world-locked gameplay plane. Increase canopy coverage progressively beyond the threshold. Cache irregular fog washes between planes and overlay restrained monochrome paper fibers across the frame.",
      "check": "Reject scenery that translates as one sheet, foreground ink that persistently hides the player, flat empty forest interiors or fog that erases depth separation. Confirm four visibly moving depth planes."
    },
    "figure": {
      "observation": "The anchor's small dark traveler remains legible against the pale field through a distinct head, forward-leaning torso and separated legs. Clothing details are inferred from the brief.",
      "implementation": "Draw an articulated ink silhouette approximately 4–5% of viewport height, with a bowed head, short flaring cloak, narrow limbs and trailing cloth. Animate opposing strides, jump tuck and landing compression. Preserve a pale local backdrop and a small contact stain beneath grounded feet.",
      "check": "Reject a featureless dot, oversized hero, merged legs during the entire walk cycle, sliding feet, floating idle pose or disappearance against dense bamboo. Verify a real jump exceeding 10 world units and returning to standing height."
    },
    "forest": {
      "observation": "The anchor's high canopy and descending vertical strokes establish scale. Explicit bamboo joints, clump structure and the immense right-hand wall are brief-driven requirements.",
      "implementation": "Construct seeded groups of three to nine culms with varied lean, tapered segmented shafts, double node marks, broken dry edges and asymmetric branches. Layer broad canopy washes beneath hundreds of directional leaf strokes. Keep distant clumps pale and irregular, with darkest detail near the threshold and overhead. Cache bounded overlapping tiles in vanilla canvas.",
      "check": "Reject generic woodland trunks, bare poles, evenly spaced stripes, repeated leaf stamps, visibly clipped crowns or a sparse opening wall. At gameplay scale, near culms must show both nodes and leaf-bearing branches."
    },
    "ground": {
      "observation": "A thin high-contrast horizontal structure anchors the traveler above a lighter wash. Its upper edge reads more clearly than its underside.",
      "implementation": "Use a continuous pale approach with an ink contact line, followed by staggered brush-painted stone shelves and bamboo footbridges inside the forest. Derive rendered lips and collision surfaces from the same geometry. Provide forgiving jump arcs, coyote time, buffered jumps and safe recovery below missed platforms. Place five collectible ink leaves along a reachable route.",
      "check": "Reject invisible collision boundaries, impossible gaps, ambiguous landing lips or collectibles unreachable by normal movement. Confirm uninterrupted initial rightward travel exceeding 40 units in 2.5 seconds, reliable landing and completion by collecting all five leaves."
    },
    "interface": {
      "observation": "The anchor uses small light marks over dark canopy and discreet circular illustrated controls near the lower edge. Exact objective text and start presentation are inferred from the brief.",
      "implementation": "Set a restrained ink title, 'Frozen Umbral', in the white opening with 'Gather five fallen leaves' and a device-appropriate start hint. Show a hand-drawn leaf counter initialized to 0/5. Use arrow keys or A/D and Space to jump; on touch, show thumb-sized washed circles with illustrated direction and jump marks. Accept click, tap, key or window.__umbral.start(). Display a quiet completion inscription and replay action. Expose live started, playerX, playerY, layers, goalTotal, goalCollected and consoleErrors values from load.",
      "check": "Reject oversized panels, illegible hints, touch targets overlapping terrain, keyboard-only instructions on touch devices or a missing objective before movement. Verify clean load with zero console errors, start by every supported method, persistent progress from 0/5 to 5/5 and an unmistakable completion state."
    }
  }
}
