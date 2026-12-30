{
  "sources": {
    "design/reference/umbral.jpg": {
      "composition": {
        "component": "atmosphere",
        "observation": "The upper third is a continuous dark canopy, with brightness 99–105 against 204–216 below. A minute traveler occupies the pale lower field, surrounded by considerable empty space.",
        "implementation": "Preserve the dramatic disparity of scale and the dark-to-pale vertical rhythm. Adapt the portrait reference to the brief's lateral opening: place the traveler near 25% width and 77% height, with the bamboo wall beginning near 58% width. Extend the canopy overhead as the player enters.",
        "check": "Reject an opening dominated by scenery on the left, a centered hero, an evenly filled frame, or an interior without a distinct dark upper mass."
      },
      "geometry": {
        "component": "forest",
        "observation": "Closely spaced vertical marks descend from an irregular canopy. Their widths, lengths and visibility vary, with narrow pale channels between groups. The low horizontal crossing contrasts with the vertical forest.",
        "implementation": "Build seeded clumps of leaning, tapered bamboo from individually bowed internodes, projecting joint rings and branching leaf sprays. Overlap clumps at different scales. Use broken horizontal ink ledges as traversable crossings.",
        "check": "Reject evenly spaced parallel poles, uninterrupted smooth shafts, repeated identical leaf crowns, or platforms indistinguishable from background marks."
      },
      "materials": {
        "component": "ground",
        "observation": "The pale field contains fine mottling and isolated ink flecks. The crossing has a dark irregular upper lip, a lighter interior and a soft broken reflection beneath it. The measured palette has slight channel differences.",
        "implementation": "Translate reference values to neutral greys with equal RGB channels. Combine seeded paper fibers, translucent wash deposits, dry-brush gaps and sparse splatter. Draw ledges with a dense contact lip and diluted underside.",
        "check": "Reject tinted pixels, smooth uniform fills, ruler-straight ledges, conspicuous repeating noise tiles or texture strong enough to obscure landing edges."
      },
      "lighting": {
        "component": "atmosphere",
        "observation": "Contrast is 67.6. Dark overhead foliage dissolves into pale mist below; distant slopes and fine shafts remain visible through the wash. Depth comes from ink density rather than directional highlights.",
        "implementation": "Use four independently scrolling planes with progressively stronger ink toward the viewer. Apply uneven white fog between planes and a vertical wash fading lower culms. Preserve a pale corridor behind the traveler.",
        "check": "Reject equally dark depth planes, hard fog boundaries, luminous effects, or a traveler lost against dense black bamboo."
      },
      "technique": {
        "component": "figure",
        "observation": "The traveler reads as a compact dark brush silhouette on a narrow crossing. Edge density is 0.1499; concentrated fine marks in the forest contrast with relatively quiet paper around the figure.",
        "implementation": "Use a small articulated ink silhouette with a dipped head, flared coat, separated legs and trailing cloth. Render tapered pressure strokes with seeded contour variation and restrained bleed. Concentrate fine detail in foliage rather than the walking corridor.",
        "check": "Reject a featureless pawn, oversized character, mechanically crisp outlines, unstable stroke flicker or equally busy texture across the entire frame."
      }
    }
  },
  "approaches": [
    {
      "name": "Layered ink plates",
      "tradeoff": "Generate deterministic bamboo and wash artwork into bounded offscreen canvas strips, then composite four scrolling planes beneath live figure and terrain strokes. Strong material detail and stable motion at the cost of cache management.",
      "validation": "Inspect opening, threshold and deep-forest frames at desktop and touch sizes. Traverse strip boundaries in both directions, verify distinct displacement and stable grain, then run the movement, jump, monochrome and telemetry checks.",
      "scores": {
        "fidelity": 5,
        "performance": 5,
        "maintainability": 4,
        "delivery": 4
      }
    },
    {
      "name": "Live brush field",
      "tradeoff": "Redraw visible seeded bamboo, foliage and wash paths directly each frame. Simpler scene ownership and flexible resizing, but dense translucent strokes compete with animation time and may require reduced foliage detail.",
      "validation": "Compare canopy density and figure readability at the same three scene positions. Stress continuous scrolling and jumping on narrow screens; reject visible redraw jitter or a thinned-out forest.",
      "scores": {
        "fidelity": 4,
        "performance": 2,
        "maintainability": 4,
        "delivery": 4
      }
    }
  ],
  "components": {
    "atmosphere": {
      "observation": "The reference separates distant pale slopes, ghostlike verticals and a nearly black canopy. The broad lower wash allows the smallest dark marks to register.",
      "implementation": "Use cached ink plates for distant ridges, mist bamboo, middle clumps and near foliage at camera factors 0.12, 0.34, 0.65 and 1.12. Increase overhead coverage gradually during entry. Composite thin neutral fog between plates and subtle stationary paper grain over the full canvas.",
      "check": "Reject fewer than three visibly distinct scrolling rates, a flat wallpaper effect, abrupt scenery transitions, colored pixels or fog that erases the walkable route."
    },
    "figure": {
      "observation": "The reference figure is tiny but recognizable through a forward inclination, compact head and contrasting stance against the pale crossing.",
      "implementation": "Keep the figure approximately 4% of viewport height with a readable minimum size. Assemble head, coat, sleeves, legs and scarf from tapered black marks. Animate alternating foot plants, a compressed takeoff, tucked airborne pose and settling landing. Anchor feet and contact shadow to collision surfaces.",
      "check": "Reject sliding feet, merged limbs at normal scale, a detached shadow or an unreadable airborne pose. Holding right for 2.5 seconds must advance more than 40 world units; Space must produce a rise greater than 10 units and return to standing."
    },
    "forest": {
      "observation": "The reference suggests an immense forest through overlapping vertical strokes, intermittent branches and a canopy that merges into a dark roof. Explicit joint rings and clumped growth are brief requirements.",
      "implementation": "Seed clustered roots with varied spacing and lean. Draw tapered hollow-looking culms in unequal segments with dark collars, pale joint breaks and occasional split branches. Layer pointed leaf fans into irregular canopy masses, preserving fine individual silhouettes along their edges. Cache overlapping strips with bleed margins.",
      "check": "Reject generic trunks, bare poles, uniform joint spacing, identical clumps, rectangular canopy edges, visible cache seams or a forest that never surrounds the player."
    },
    "ground": {
      "observation": "A dark horizontal brush crossing provides a precise footing line against pale mist. Its irregular underside and sparse lower marks imply weight without filling the negative space.",
      "implementation": "Begin with an unobstructed pale walking shelf. Inside the forest, connect broken ink bridges, low rises and reachable staggered ledges. Derive collision and painted upper edges from the same geometry. Place five collectible white leaf silhouettes with dark ink outlines along the route; restore missed jumps to the last safe footing.",
      "check": "Reject floating feet, invisible collision edges, unreachable leaves, mandatory jumps during the initial movement check or routes that cannot be completed with either input method."
    },
    "interface": {
      "observation": "The reference uses discreet upper information and circular illustrated controls near the lower corners. The central picture remains largely unobstructed. Objective and completion messaging are inferred from the brief.",
      "implementation": "Present Umbral and a quiet start invitation on the open paper. Show 'Gather five leaves' with a leaf glyph and live 0/5 counter. Use ink arrow and jump glyphs in generous translucent touch circles, switching to localized keyboard hints for keyboard input. Accept click, tap, key or window.__umbral.start(). Finish with a restrained completion inscription and replay control. Expose live started, playerX, playerY, layers, goalTotal, goalCollected and consoleErrors values from load.",
      "check": "Reject illegible hints, controls covering the traveler, permanent desktop touch clutter, missing progress, duplicate collection or absent completion. Verify clean load with zero console errors, four layers, five goals and zero collected; complete and replay using both input modes."
    }
  }
}
