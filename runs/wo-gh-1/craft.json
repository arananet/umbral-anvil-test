{
  "sources": {
    "design/reference/umbral.jpg": {
      "composition": {
        "component": "atmosphere",
        "observation": "The upper third is dark and crowded; the lower two thirds dissolve into luminous empty paper. Grid brightness averages 100 above and 210 below.",
        "implementation": "Preserve the dark canopy and pale clearing, shifting the forest mass toward the right for the specified opening. Place the tiny figure near the lower-left third.",
        "check": "Reject an evenly filled opening, a dominant figure, or a canopy without substantial white breathing space below."
      },
      "geometry": {
        "component": "forest",
        "observation": "Long, closely spaced vertical strokes vary in width, inclination and visibility. Fine branching interrupts the canopy boundary.",
        "implementation": "Generate seeded bamboo clumps with tapered internodes, overlapping node collars, alternating branchlets and pointed leaf sprays. Vary spacing and lean within each clump.",
        "check": "Reject smooth poles, evenly spaced vertical stripes, identical clumps or a featureless canopy silhouette."
      },
      "materials": {
        "component": "ground",
        "observation": "The horizontal crossing has a broken dark rim, pale interior and diffuse underside against mottled paper. The supplied palette has a slight tint.",
        "implementation": "Translate reference values to neutral greys. Build landing surfaces from layered dry-brush rims, translucent washes and granular undersides; apply fine grain across the entire canvas.",
        "check": "Reject tinted pixels, crisp rectangular platforms, flat white backgrounds or texture that obscures landing edges."
      },
      "lighting": {
        "component": "atmosphere",
        "observation": "Dark overhead foliage gives way to mist-softened trunks and distant grey silhouettes. Measured contrast is 67.6.",
        "implementation": "Use separate value ranges and vertical fog masks for distant ridges, rear bamboo, middle clumps and near foliage. Retain pale openings behind the playable route.",
        "check": "Reject uniformly black forest layers, opaque fog over the figure or distant forms as sharp and dark as foreground ink."
      },
      "technique": {
        "component": "figure",
        "observation": "A compact dark moving silhouette remains recognizable against the pale crossing. Fine irregular marks coexist with broad washes; measured edge density is 0.1499.",
        "implementation": "Draw an articulated ink figure with a distinct head, bent limbs and trailing coat. Use seeded contour variation, translucent stroke fringes and sparse dry-brush gaps throughout.",
        "check": "Reject a stick figure, an unreadable merged silhouette, mechanically perfect outlines or animated texture shimmer."
      }
    }
  },
  "approaches": [
    {
      "name": "Layered ink scroll",
      "tradeoff": "Seeded procedural brushwork cached into overlapping canvas tiles preserves detailed bamboo and stable paper texture while limiting redraw cost. Requires careful tile seams and memory bounds.",
      "validation": "Inspect opening and interior frames at desktop and phone sizes. Traverse tile boundaries in both directions, verify four distinct parallax rates, run all telemetry checks and complete the collection route with keyboard and touch.",
      "scores": {
        "fidelity": 5,
        "performance": 5,
        "maintainability": 4,
        "delivery": 4
      }
    },
    {
      "name": "Live brush theatre",
      "tradeoff": "Redrawing every culm, leaf and wash each frame permits continuous organic motion and simpler scene editing, but dense forests increase CPU cost and risk distracting shimmer.",
      "validation": "Compare stationary and moving frames for contour stability, measure frame pacing in the densest grove, verify monochrome pixels and complete the same movement and objective checks.",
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
      "observation": "The reference derives depth from falling contrast, pale fog and a heavy overhead mass rather than colour or explicit illumination.",
      "implementation": "Composite cached distant ridges, rear bamboo, middle bamboo and foreground sprays at camera rates 0.12, 0.35, 0.68 and 1.18. Gradually increase canopy coverage and near-layer contrast on entry. Finish with a subtle screen-space paper grain.",
      "check": "Reject a flat lateral scroll, repeating fog seams, coloured washes or a forest interior that loses all pale separation between planes."
    },
    "figure": {
      "observation": "The reference figure is small relative to the vertical forest, yet its leaning posture and separated legs communicate motion.",
      "implementation": "Keep the figure approximately 4–5% of viewport height, with a dark hood, short coat, separated feet and restrained scarf. Animate idle, stride, ascent and landing poses around a shared foot anchor. Preserve local contrast against dark bamboo.",
      "check": "Reject sliding feet, floating contact, indistinguishable jump and walk poses, or loss of the figure against the densest grove."
    },
    "forest": {
      "observation": "The reference shows layered vertical rhythms beneath a ragged, leafy ceiling. Explicit segmented bamboo and the right-heavy opening are brief-driven refinements.",
      "implementation": "Start the dense wall near the rightmost two fifths of the opening. Use clustered roots, irregular tapered segments, paired node strokes, fine side branches and overlapping lance-shaped leaf fans. Cache seeded wash and bristle passes in padded tiles.",
      "check": "Reject bare poles, generic tree trunks, uniform node spacing, visible tile repeats or a thin forest that fails to tower over the player."
    },
    "ground": {
      "observation": "A narrow dark horizontal crossing defines the playable plane amid bright mist. Additional traversable terrain is required by the brief.",
      "implementation": "Begin with a long unobstructed pale approach, then introduce staggered ink ledges and bamboo footbridges inside the grove. Derive collision tops and painted rims from the same geometry. Provide forgiving jumps, short coyote time and safe recovery.",
      "check": "Reject hidden landing surfaces, unreachable objectives, mismatched feet and collision edges, or an opening obstacle that prevents the initial walking check. Verify a jump rises over 10 world units and returns to standing."
    },
    "interface": {
      "observation": "The reference uses small pale lettering and circular illustrated controls near the margins, leaving the central landscape unobstructed.",
      "implementation": "Use a restrained Umbral title and start invitation in the clearing. Show 'Gather 5 fallen leaves' with five outlined leaf marks that fill on collection. Place high-contrast collectible leaves along the forest route. Display keyboard hints or large translucent left, right and jump touch controls according to input. End with a quiet completion inscription and replay action.",
      "check": "Reject unreadable text, controls covering the route, unclear collectible states or progress that disagrees with telemetry. Verify click, tap, key and programmatic start, simultaneous touch movement and jumping, and visible completion at five leaves."
    }
  }
}
