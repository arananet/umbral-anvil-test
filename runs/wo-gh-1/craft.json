{
  "sources": {
    "design/reference/umbral.jpg": {
      "composition": {
        "component": "atmosphere",
        "observation": "The upper third is dark and crowded; the lower two thirds dissolve into pale emptiness. Grid brightness averages approximately 100 above and 210 below. The small figure occupies the lower left.",
        "implementation": "Preserve the vertical value hierarchy while shifting the forest mass right for the opening. Place the figure near 27% width and 77% height, with the bamboo threshold near 60% width. Let the canopy spread overhead as play advances.",
        "check": "Reject an opening with evenly distributed bamboo, insufficient white breathing room, a central oversized figure or a forest that reads as a distant decorative strip."
      },
      "geometry": {
        "component": "forest",
        "observation": "Long, slender verticals vary in spacing, weight and visibility beneath an irregular canopy. Their scale dwarfs the figure. The narrow horizontal walkway interrupts the vertical rhythm.",
        "implementation": "Generate seeded clumps of slightly inclined, tapered culms with discontinuous internodes, projecting node rings, branching twigs and clustered lanceolate leaves. Contrast their height with low horizontal landing surfaces.",
        "check": "Reject uniformly spaced poles, uninterrupted smooth trunks, identical node heights, isolated leaf symbols or a canopy without overlapping silhouettes."
      },
      "materials": {
        "component": "ground",
        "observation": "The walkway has a broken dark upper edge, uneven underside and pale reflected wash. The surrounding paper is mottled rather than digitally flat. The measured palette has slight chromatic variation.",
        "implementation": "Discard hue and retain luminance relationships. Build ground from layered dry-brush marks, interrupted ink rims and diluted underside washes. Composite seeded grayscale paper grain across the entire canvas.",
        "check": "Reject colored pixels, pristine rectangular platforms, uniformly flat white areas, conspicuous repeating grain or heavy noise that obscures footing."
      },
      "lighting": {
        "component": "atmosphere",
        "observation": "The brightest area lies below the canopy. Distant silhouettes fade toward the paper while nearer verticals retain dark accents. Measured contrast is 67.6.",
        "implementation": "Use four independently scrolling value planes with pale fog between them. Fade culm bases selectively into white and preserve near-black accents around the canopy, figure and landing rims.",
        "check": "Reject equal contrast across depth planes, opaque fog hiding the player, a uniformly dark forest floor or a conspicuous artificial spotlight."
      },
      "technique": {
        "component": "figure",
        "observation": "The traveler is a compact dark gesture with a distinct head, leaning torso and separated legs. Fine irregular edges coexist with broad diffuse washes; measured edge density is 0.1499.",
        "implementation": "Animate a small articulated brush silhouette with a hat brim, coat hem, alternating legs and weighted landing poses. Use overlapping tapered strokes and restrained edge bleed rather than outlined vector shapes.",
        "check": "Reject a stick figure, featureless dot, rigid sliding pose, crisp geometric outline or silhouette that disappears against the bamboo."
      }
    }
  },
  "approaches": [
    {
      "name": "Layered ink plates",
      "tradeoff": "Seeded procedural bamboo and washes are baked into bounded offscreen canvas tiles. Independent parallax, live figure animation and a final paper pass preserve atmosphere without repainting thousands of leaves each frame. Tile continuity requires care.",
      "validation": "Inspect opening, threshold and deep forest at landscape and portrait sizes. Traverse tile seams in both directions, verify four distinct scrolling rates, sample grayscale pixels and complete all five pickups using keyboard and touch. Run C1-C5 and S6.",
      "scores": {
        "fidelity": 5,
        "performance": 5,
        "maintainability": 4,
        "delivery": 5
      }
    },
    {
      "name": "Live brush simulation",
      "tradeoff": "Redraw procedural stroke bundles, individual leaves and evolving wash masks every frame. Richer local movement comes at greater CPU cost, temporal shimmer risk and less predictable mobile performance.",
      "validation": "Compare stationary grain stability and moving canopy detail against the anchor. Stress dense forest traversal on a narrow viewport, inspect frame pacing and verify the same movement, objective and telemetry checks.",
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
      "observation": "The reference creates distance through disappearing verticals, suspended pale washes and a dark overhead mass rather than perspective outlines. The right-weighted opening is a brief requirement.",
      "implementation": "Use cached grayscale planes for distant mist silhouettes, pale bamboo, middle clumps and foreground ink at camera factors 0.14, 0.36, 0.68 and 1.12. Introduce each plane progressively across the threshold. Keep subtle paper fibers fixed to the frame.",
      "check": "Reject flat synchronized scrolling, visible tile boundaries, flickering grain, abrupt scenery changes or loss of the dark-above and light-below hierarchy inside the forest."
    },
    "figure": {
      "observation": "The reference traveler is extremely small but readable against pale ground. Clothing and forward posture carry more information than facial detail.",
      "implementation": "Draw a near-black traveler approximately 4.5% of logical viewport height with a minimum readable display size. Animate hat, coat, bent limbs and feet from velocity and jump phase. Reserve a soft pale wash behind dark encounters. Use fixed-step movement, a 150-unit-per-second walk and a jump exceeding 60 world units.",
      "check": "Reject floating feet, obscured limbs, skating, midair walking or camera movement mistaken for player motion. ArrowRight for 2.5 seconds must advance world X over 40 units; Space must change world Y over 10 units and return to standing."
    },
    "forest": {
      "observation": "Fine vertical stalks and a concentrated leafy ceiling dominate the anchor. Visible node rings and clumped growth are explicit brief requirements beyond what the thumbnail resolves.",
      "implementation": "Bake deterministic clumps of three to eight culms into overlapping tiles. Vary diameter, lean, internode length, ring thickness and pigment. Add dry seams, side branches and layered sprays of pointed leaves. Keep foreground culms sparse across the playable corridor.",
      "check": "Reject generic tree trunks, bare poles, mechanical grids, repeated identical clumps, disconnected canopy patches or foreground ink that conceals jump destinations. Confirm at least three visibly distinct depth planes."
    },
    "ground": {
      "observation": "The reference uses a thin dark horizontal surface with broken edges and a soft lower echo, giving the traveler clear contact without filling the white field.",
      "implementation": "Begin with a long, unobstructed pale ink path. Inside the forest introduce low staggered bamboo walkways and stepping ledges with one-way landing collisions. Draw their contact rims from the collision geometry. Arrange five collectible white paper cranes along reachable routes, each edged in dark ink. Restore falls at the last safe footing without removing progress.",
      "check": "Reject invisible collision shelves, mismatched foot contact, ambiguous landing edges, unreachable cranes or mandatory blind jumps. Verify the initial walk and jump on level ground and finish the entire route without manual intervention."
    },
    "interface": {
      "observation": "The anchor uses restrained upper text and small circular illustrated controls near the lower corners. A title, explicit collection goal and completion state are brief requirements.",
      "implementation": "Open on the composed scene with 'Frozen Umbral', 'Gather five paper cranes' and a device-appropriate start hint. During play show a small crane glyph and collected count. Use arrow-key and Space hints on keyboard; draw generous translucent ink-ring left, right and jump controls for touch with simultaneous pointer support. Start by click, tap, key or window.__umbral.start(). End with a quiet completion inscription and replay action.",
      "check": "Reject illegible text, oversized panels, unrelated controls, touch targets covering landings or missing progress feedback. Confirm the initial count is 0/5, each crane increments once and 5/5 produces completion. Verify live window.__umbral fields started, playerX, playerY, layers, goalTotal, goalCollected and consoleErrors, with zero errors on clean load."
    }
  }
}
