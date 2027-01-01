{
  "sources": {
    "design/reference/umbral.jpg": {
      "composition": {
        "component": "atmosphere",
        "observation": "Portrait 390 × 844. Dark foliage crowns the frame; pale mist occupies the middle and lower forest. The walkway begins at 73% height, the figure stands at 30% width, and water fills the foreground. The first gap opens near 78% width.",
        "implementation": "Use a 844-unit logical height with responsive horizontal framing. Anchor the initial player at x=0.30W, board tops at y=616, waterline near y=674 and the first gap at x=0.78W. Extend scenery rather than stretching it.",
        "check": "Reject a centered oversized hero, high horizon, empty title backdrop, cropped canopy or walkway outside 70–77% of frame height."
      },
      "geometry": {
        "component": "forest",
        "observation": "Long nearly vertical trunks of varying widths span the frame. Strong foreground stems interrupt numerous faint stems. Hanging foliage descends unevenly to roughly 24% height. Angular mountain peaks rise behind the right half.",
        "implementation": "Generate seeded continuous trunk contours with slight taper and restrained lateral irregularity. Interleave distant mountain silhouettes, serrated tree lines and four trunk planes. Build canopy edges from drooping branchlets and pointed leaf clusters.",
        "check": "Reject evenly spaced poles, segmented bamboo, conspicuous bends, identical tree widths, hard trunk bases or an uninterrupted horizontal canopy edge."
      },
      "materials": {
        "component": "ground",
        "observation": "Narrow weathered boards have individual seams, grain scratches and muted tonal variation. A nearly black broken fascia sheds fine hanging fibres. Thin supports descend into horizontally interrupted reflections.",
        "implementation": "Construct board quadrilaterals with seeded edge offsets, fine longitudinal scratches and occasional nail marks. Layer an irregular ink underside, tapered dangling strands and braced posts. Reflect geometry into clipped, displaced horizontal strips.",
        "check": "Reject a flat solid platform, evenly repeated board texture, clean rectangular underside, missing posts or an intact mirror image."
      },
      "lighting": {
        "component": "atmosphere",
        "observation": "Blue-green darkness at the crown opens into luminous warm paper below. The measured brightness grid is [99,105,97,212,211,204,209,216,207], with contrast 67.6. The center is slightly brighter than the sides.",
        "implementation": "Blend #1a282a, #3a4647, #55605e, #99a29d, #abb2ad, #d9dcd6 and #eaece7 using vertical washes, translucent fog bands and a faint diagonal shaft. Apply depth-dependent opacity before compositing grain.",
        "check": "Sample the rendered canvas in nine cells. Reject neutral monochrome, saturated accents, a dark lower half, inverted brightness progression or large featureless white regions. Compare cell means against the anchor within approximately 18 brightness units."
      },
      "technique": {
        "component": "atmosphere",
        "observation": "Fine mottled paper texture persists through sky, foliage, mist and water. Silhouettes combine soft atmospheric edges with sharp ink details. Measured edge density is 0.1499.",
        "implementation": "Cache seeded ink washes, layered stipple, broken contour marks and irregular leaf stamps on local offscreen canvases. Composite a subtle full-frame paper texture with independently animated leaves and water ripples.",
        "check": "Reject smooth vector gradients without grain, uniform digital noise, coarse pixelation, repetitive stamps or sharp distant trees. Compare edge density using the anchor measurement method and inspect at native size."
      }
    }
  },
  "approaches": [
    {
      "name": "Layered ink print",
      "tradeoff": "Seeded procedural painting cached into independently scrolling canvas planes preserves detailed textures and supports genuine parallax. Requires careful initial tuning of silhouettes and fog masks.",
      "validation": "Compare the native portrait frame against the anchor, its palette and brightness grid. Inspect landscape extensions, scroll through every plane, exercise keyboard and touch gameplay, and run C1–C6 against live canvas and telemetry.",
      "scores": {
        "fidelity": 5,
        "performance": 5,
        "maintainability": 4,
        "delivery": 4
      }
    },
    {
      "name": "Immediate ink drawing",
      "tradeoff": "Redrawing all paths, leaves, scratches and atmospheric marks each frame simplifies scene editing and continuous variation but sacrifices texture density and mobile rendering headroom.",
      "validation": "Render the same seeded portrait composition, compare canopy detail and grain with the anchor, then measure sustained movement responsiveness and visual stability during jumps, scrolling and resizing.",
      "scores": {
        "fidelity": 4,
        "performance": 2,
        "maintainability": 4,
        "delivery": 4
      }
    }
  ],
  "conflicts": [
    {
      "trait": "composition",
      "reference": "The visible crane counter reads 1 / 5 in an active traversal scene.",
      "brief": "The initial objective count must be 0 / 5 and play must begin from a start state.",
      "enforced_by": ""
    }
  ],
  "components": {
    "atmosphere": {
      "observation": "A dense dark teal crown dissolves into layered translucent forest and warm fibrous paper. Mountain ridges are strongest toward the right. Scattered pale leaves stand out above, while dark leaves remain visible against lower mist.",
      "implementation": "Use the Layered ink print approach. Paint a full-bleed warm paper base, cool vertical wash, two irregular mountain ridges, a fine distant conifer line, overlapping fog and a restrained shaft. Cache deterministic grain at multiple scales. Animate tapered light and dark leaves with slow flutter at three depths. Keep the painted scene visible during start, pause and completion.",
      "check": "At 390 × 844 and wider viewports, reject blank margins, grey-only pixels across the scene, vivid hues, missing mountain silhouettes, textureless mist or a title overlay that conceals the painting. Verify the top remains substantially darker than the lower two thirds."
    },
    "figure": {
      "observation": "The figure is approximately 36–39 pixels tall in the 844-pixel reference. Its dark profile faces right, with tied hair trailing left, a projecting cape hem, separated legs and a small weapon silhouette.",
      "implementation": "Draw an articulated ink silhouette approximately 4.4% of logical height using separate head, ponytail, torso, cape, arms, legs and sword paths. Animate planted steps, airborne knees, wind-lagged cloth and a directional sword arc. Use a short active sword hitbox to sever obstructing growth. Implement fixed-step movement, buffered jumping and grounded recovery.",
      "check": "Reject a featureless blob, giant character, floating feet, unreadable hair or static cape. Confirm ArrowRight advances more than 40 units in 2.5 seconds, Space changes height by more than 10 units and lands, and a sword strike visibly clears a blocked route."
    },
    "forest": {
      "observation": "Numerous pale narrow trunks fill gaps between darker stems. Strong stems near x=13, 70, 129, 178, 258, 332 and 368 establish an irregular rhythm. Their lower portions fade progressively rather than ending at the bridge.",
      "implementation": "Seed the opening layout from the anchor positions, continuing with nonperiodic procedural spacing. Cache mountains, distant tree line, far stems, middle stems and near stems at camera factors 0.04, 0.10, 0.19, 0.34 and 0.55. Apply individual vertical fog masks and lighter distant pigments. Overlay hanging sprays of densely grouped pointed leaves, fine twigs and occasional open gaps.",
      "check": "Reject broad empty columns, mechanically regular trunks, hard rectangular vegetation or foliage ending in a straight band. Compare two camera positions to confirm at least three distinct painted depth layers move at different rates and distant details remain paler."
    },
    "ground": {
      "observation": "The opening bridge extends from the left edge to about x=303. Its board surface runs from y=616 to y=637, followed by a rough dark edge. A higher landing enters near x=361, y=599. Pale water carries broken reflections below the supports. Reeds enter from the bottom right.",
      "implementation": "Paint individual perspective boards, irregular seams, underside splinters, support braces and suspended roots. Match collision tops to visible landing edges. Generate a short authored course with reachable jumps, cuttable thickets and five distinct paper cranes. Provide safe respawn points that preserve collected cranes and cleared growth. Render reflected boards, posts and figure in faint displaced horizontal bands, with foreground reeds outside the main path.",
      "check": "Reject invisible landings, impossible gaps, paper-thin ground, pristine edges, missing water detail or reeds obscuring controls. Traverse all five objectives, cut each obstruction, fall after collecting a crane, confirm retained progress, complete the route and replay from zero."
    },
    "interface": {
      "observation": "A white folded-crane outline and spaced serif count sit near the upper left. Four compact white line icons occupy the upper right. The centered serif hint reads “Pulsa el botón de salto para cruzar.” over a translucent dark strip. Four approximately 58-pixel outlined circles sit near the bottom with paired directional, sword and jump symbols.",
      "implementation": "Set html lang=\"es\". Render a transparent accessible control layer aligned with the painted canvas. Use local serif system fonts and hand-drawn line icons. Show 0 / 5 initially and update through 5 / 5. Provide Contraste, Pausa, Sonido and Pantalla completa buttons with working states and Spanish accessible names. Adapt brief hints to keyboard or touch. On touch place thin circles at approximately 12%, 30%, 69% and 88% width, centered at 93% height. Support simultaneous pointer input, ArrowLeft/ArrowRight, Space and X. Start via click, tap, gameplay key or window.__umbral.start(); unlock generated Web Audio only after a player gesture. Use compact Spanish start, recovery and completion prompts with replay. Implement root index.html, local vanilla JavaScript and canvas without external resources. Expose live window.__umbral values for started, playerX, playerY, layers, goalTotal, goalCollected and consoleErrors from initial load.",
      "check": "Reject non-Spanish labels, a large opaque title card, illegible hints, filled gamepad controls, missing sword icon or clipped touch targets. Verify every top icon works, sound remains silent until interaction, keyboard and multitouch can finish the route, and replay resets progress. Serve over HTTP without network dependencies; confirm zero console errors, initial 0 / 5, five total objectives, live positions, at least three layers, functional programmatic start and all C1–C6 checks."
    }
  }
}
