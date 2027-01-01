{
  "sources": {
    "design/reference/umbral.jpg": {
      "composition": {
        "component": "forest",
        "observation": "Twelve panels pair six scenes across portrait and landscape. Title divides pale paper from dense forest near the midpoint. Play concentrates silhouettes along the lower fifth beneath expansive mist. The ending centers the torii and adds cinematic bars.",
        "implementation": "Use six responsive scene compositions with separate portrait and landscape anchors. Place title forest boundary at 56% portrait and 48% landscape. Set playable decks near 76% and 80% height respectively. Reframe the shrine for the ending without stretching geometry.",
        "check": "Reject cropped title lettering, centered title forest, excessive foreground occupation, missing landscape negative space, or an ending that retains the combat framing."
      },
      "geometry": {
        "component": "ground",
        "observation": "Long narrow decks have irregular plank seams, thin dark edges, exposed posts and dangling fibres. Gaps reveal pale water. The torii has tapered supports, an upward-curving lintel, secondary beams and suspended streamers.",
        "implementation": "Generate seeded plank polygons and separate splinter, fibre and post paths from shared collision geometry. Construct the torii from tapered paths, curved beams, a sagging rope and angular paper streamers. Preserve proportions across aspect ratios.",
        "check": "Reject uniform rectangles, floating decks, indistinct landing edges, oversized gaps, straight torii lintels or absent rope details."
      },
      "materials": {
        "component": "atmosphere",
        "observation": "Measured palette is #b2b9b5, #ecece8, #dfe1dc, #4b5555 and #f7f7f4. Deep blue-green silhouettes contrast with warm fibrous paper. Ink edges feather and water fragments reflected marks.",
        "implementation": "Use a restrained blue-green pigment ramp through #1a282a, #55605e and #99a29d into measured paper tones. Cache seeded grain, translucent washes and stippled edges. Reflect visible silhouettes in horizontally displaced scanline strips.",
        "check": "Reject neutral grayscale, saturated accents, smooth vector-flat surfaces, strong repeating noise, mirror-perfect reflections or dark water."
      },
      "lighting": {
        "component": "atmosphere",
        "observation": "Storyboard brightness grid is [195,168,169,178,214,174,183,189,180], with contrast 65.0. Forest light passes through a dark canopy into luminous lower fog. Shrine scenes open into diagonal shafts and small pale lanterns.",
        "implementation": "Layer translucent fog bands between depth planes, a diffused sun behind trunks, softly clipped shafts and restrained ivory lantern halos. Treat grid measurements as storyboard-level evidence rather than per-scene targets.",
        "check": "Reject opaque fog hiding platforms, equally dark depth planes, hard spotlight cones, broad yellow illumination or a shrine lacking its luminous opening."
      },
      "technique": {
        "component": "figure",
        "observation": "Measured storyboard edge density is 0.2547. Fine clustered vegetation surrounds distinctly posed ink silhouettes. Ren has a swept cape, tied hair and narrow blade; Kuro is angular and Hana visibly smaller. Motion sequence details beyond the storyboard are spec inferences.",
        "implementation": "Combine cached procedural ink scenery with articulated canvas figures, joint-driven garment meshes and independently delayed hair and ribbon chains. Draw sword arcs from the animated hand and preserve pale costume marks.",
        "check": "Reject stick figures, rigid capes, sliding feet, interchangeable silhouettes, featureless canopy blocks or detail density that obscures the action."
      }
    }
  },
  "approaches": [
    {
      "name": "Layered procedural ink",
      "tradeoff": "Seeded offscreen scenery caches preserve fine brush texture and responsive composition while live articulated figures, water and particles provide motion. Requires careful cache sizing and scene-specific art direction.",
      "validation": "Render all six scenes at portrait and landscape sizes. Inspect silhouette scale, fog separation, texture, reflection and controls. Exercise the full five-phase journey, telemetry, input timing and offline load.",
      "scores": {
        "fidelity": 5,
        "performance": 5,
        "maintainability": 4,
        "delivery": 4
      }
    },
    {
      "name": "Immediate-mode ink illustration",
      "tradeoff": "Redrawing every brush path and atmospheric layer each frame simplifies scene integration and dynamic lighting but makes dense foliage, grain and reflected detail expensive on phones.",
      "validation": "Compare the same twelve scene compositions and journey checks while measuring sustained frame time during forest scrolling, cape motion and shrine particles.",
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
      "trait": "controls",
      "reference": "Title omits pause, story shows only sound and fullscreen, and the cinematic ending hides the gameplay HUD.",
      "brief": "Four working top-right controls are specified without scene exceptions.",
      "enforced_by": ""
    },
    {
      "trait": "composition",
      "reference": "The ending shows an unobstructed embrace beneath the torii without a visible crane counter, final line or replay button.",
      "brief": "The complete phase requires 5 / 5, a last story line and a replay action.",
      "enforced_by": ""
    }
  ],
  "components": {
    "atmosphere": {
      "observation": "Warm paper remains visible through cool ink washes. Sparse falling leaves, diagonal light, fine grain and dark corner reeds give the empty space depth. The shrine is brighter and less wooded than the route.",
      "implementation": "Use deterministic tiled paper texture, softly varying pigment washes, three particle depths, additive pale shafts and seeded reed silhouettes. Keep lantern cores pale cream. Generate ambience and event sounds through Web Audio after player interaction.",
      "check": "Sample rendered canvas for cool pigment and low saturation. Reject plain white backgrounds, neutral grey fog, dense particle curtains, conspicuous texture seams or audio before interaction."
    },
    "figure": {
      "observation": "Ren is a compact, forward-leaning silhouette with a long trailing cape and ponytail. Kuro has a sharp fighting stance and raised blade. Hana is a small upright figure. Detailed motion poses are inferred from the specified motion sheet description.",
      "implementation": "Target 4% portrait and 7% landscape height. Rig hips, knees, ankles, shoulders, elbows and sword hand. Blend two idle, four run, three airborne and one strike pose with landing compression. Pin a constrained cloth mesh to the shoulders with gravity, wind, inertia, fold shading and pale hem. Simulate hair and ribbon separately. Add comb, face, armour bands and scabbard. Animate the rescue embrace and crane release.",
      "check": "Inspect idle breathing, run extension, jump tuck, landing, reversal overshoot and sword draw. Reject rigid cloth, detached limbs, identical fighter outlines, oversized actors or an ending without physical contact."
    },
    "forest": {
      "observation": "Title trunks form an almost solid right-hand curtain beneath a heavy canopy. Route trunks span the frame in progressively lighter planes, fading before the water. Mountains, jagged wooded ridges, sun and distant pagoda remain visible between them.",
      "implementation": "Cache seeded mountain, distant woodland, middle trunk and foreground canopy planes at distinct camera rates. Vary trunk width, spacing, opacity and taper. Build leaves from clustered irregular dabs. Insert fog between planes and increase near-layer density along the route. Use separate sparse shrine and illustrated story layouts.",
      "check": "Compare entry and first-crane frames in both orientations. Reject evenly spaced bars, identical layer velocities, missing fog gaps, a hidden pagoda, blank canopy edges or forest trunks obscuring the shrine."
    },
    "ground": {
      "observation": "The route places dark worn landing edges over pale reflective water. Failure exposes a genuine gap and the next raised deck. The duel occupies one continuous platform with flanking lanterns and a large torii behind the fighters.",
      "implementation": "Build twelve piers with a first safe crossing exceeding four seconds, staggered heights, one moving deck, cuttable thorns and mandatory double jumps. Place four route cranes and reserve the fifth for Hana. Use forgiving jump buffers, coyote time and safe-pier checkpoints. Show water or thorn failure before recovery. Stage a three-mark duel with a telegraphed parry, counter window and duel-only restart.",
      "check": "Reject unreachable landings, collision edges misaligned with boards, lost cranes after falls or a route reset after duel loss. Verify the failure frame, four-crane duel and five-crane embrace using keyboard and touch within 24 actions per phase with 150 ms timing tolerance."
    },
    "interface": {
      "observation": "Widely tracked serif UMBRAL, a small crane divider and rough black Jugar button occupy the pale title area. Story uses three diamond indicators, centered Spanish copy and a framed illustration. Gameplay uses fine pale icons, crane count, contextual hints and outlined circular touch controls.",
      "implementation": "Use Spanish document language, local serif fallbacks, hand-drawn canvas ornaments and accessible controls with Spanish names. Provide Jugar, Cómo jugar, Continuar and Saltar historia. Draw La promesa, El rapto and El rastro as distinct pages. Support arrows, Space, X and four multitouch buttons. Implement contrast, pause, generated sound and fullscreen. Match scene-specific HUD visibility; reveal 5 / 5, final text and Volver a jugar after the embrace settles. Serve root index.html with no build, dependencies or network. Expose live window.__umbral values for started, playerX, playerY, screenX, screenY, layers, goalTotal, goalCollected and consoleErrors, plus start() for direct first-pier play.",
      "check": "Reject unreadable text, overlapping touch targets, inactive icons, incorrect Spanish labels or hints for the wrong input. Verify clean load, zero console errors, goalTotal 5, initial count 0, at least three moving layers, CSS-pixel foot coordinates, ArrowRight displacement above 40 in 2.5 seconds and a Space jump exceeding 10 units before landing. Confirm click, tap, key and start() entry paths, all five journey phases and replay without manual intervention."
    }
  }
}
