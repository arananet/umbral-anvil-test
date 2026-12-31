{
  "sources": {
    "design/reference/umbral.jpg": {
      "composition": {
        "component": "atmosphere",
        "observation": "The upper third is a continuous dark canopy with grid brightness 99, 105, 97. The lower two thirds open into pale mist at 204–216. The tiny figure leaves the forest overwhelmingly large.",
        "implementation": "Preserve the vertical dark-to-pale transition inside the forest. Following the brief, open on expansive white paper with the figure near the lower left and the bamboo mass rising on the right.",
        "check": "Reject an opening filled edge to edge with forest, an oversized figure, or an interior without substantial luminous mist below the canopy."
      },
      "geometry": {
        "component": "forest",
        "observation": "Long, narrow vertical marks descend from irregular foliage clusters. Intervals, widths and visible lengths vary. A thin horizontal landing cuts across the vertical rhythm.",
        "implementation": "Generate seeded bamboo clumps with leaning segmented culms, swollen joints, broken node rings, branching twigs and pointed leaf sprays. Reserve horizontal strokes for playable terrain.",
        "check": "Reject evenly spaced poles, smooth uninterrupted trunks, repeated canopy stamps or landing edges indistinguishable from vegetation."
      },
      "materials": {
        "component": "atmosphere",
        "observation": "The reference palette ranges from near-black ink to pale paper with slight chromatic bias. Fine mottling survives in the light areas; measured contrast is 67.6.",
        "implementation": "Convert reference values to neutral luminance rather than reproducing the tint. Layer translucent ink deposits, feathered edges, dry-brush gaps and a fine grayscale paper texture across the entire canvas.",
        "check": "Reject unequal RGB channels, flat digital fills, visibly tiled grain, crisp vector outlines or texture strong enough to obscure the figure."
      },
      "lighting": {
        "component": "atmosphere",
        "observation": "Dark overhead foliage gives way to luminous fog. Distant silhouettes dissolve into the paper while the figure and platform retain dark contact edges.",
        "implementation": "Use depth-specific grayscale ranges and vertical wash masks. Keep distant culms pale, middle clumps moderately dark and near foliage nearly black. Fade lower stalks into mist without erasing landing surfaces.",
        "check": "Reject uniformly dark interiors, a solid gray fog overlay that flattens depth, or a player silhouette lost against the forest."
      },
      "technique": {
        "component": "forest",
        "observation": "Soft bleeding vertical strokes coexist with sharp little ink accents and scattered marks. Edge density of 0.1499 suggests selective detail rather than uniform noise.",
        "implementation": "Paint seeded, overlapping irregular brush ribbons into cached canvas strips. Add narrow darker accents at joints and leaf tips, diffuse wash underpainting and sparse ink flecks.",
        "check": "Reject mechanically straight repeated strokes, hard geometric foliage, conspicuous cache seams or flickering procedural detail during movement."
      }
    }
  },
  "approaches": [
    {
      "name": "Layered ink scroll",
      "tradeoff": "Seeded brushwork cached in bounded world strips preserves dense detail and stable grain at low redraw cost. Requires careful strip overlap and depth-specific composition.",
      "validation": "Inspect opening, threshold and deep-forest frames at desktop and phone sizes. Traverse both ways to detect seams, verify four distinct layer speeds and run all telemetry checks.",
      "scores": {
        "fidelity": 5,
        "performance": 5,
        "maintainability": 4,
        "delivery": 5
      }
    },
    {
      "name": "Live brush field",
      "tradeoff": "Redraw individual bamboo segments, foliage and washes every frame for responsive vegetation. Dense translucent strokes increase mobile rendering cost and risk temporal shimmer.",
      "validation": "Compare stationary and moving frames for stable grain and recognizable nodes. Stress dense canopy traversal on a phone-sized canvas and verify jump timing under load.",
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
      "observation": "The anchor separates dark overhead ink, faint distant shapes and pale lower mist. The brief additionally requires a white exterior that gives way to an enveloping forest.",
      "implementation": "Use four cached depth planes moving at 0.14, 0.36, 0.68 and 1.12 times camera travel. Stage their forest boundaries so the canopy gradually closes overhead. Composite neutral paper grain last.",
      "check": "Reject if walking reveals a single sliding backdrop, abrupt forest transition, synchronized planes, colored pixels or no visible difference between distant and near ink."
    },
    "figure": {
      "observation": "The anchor's small dark traveler reads through a forward-leaning pose, distinct head and trailing clothing against pale ground.",
      "implementation": "Draw a compact ink silhouette around 4–5% of viewport height with a brimmed head, tapered coat, separated legs and short trailing sash. Animate planted strides, anticipation, airborne tuck and landing compression.",
      "check": "Reject if the figure resembles a dot or stick, feet slide above terrain, jump pose is unchanged, or dark foliage hides the moving silhouette."
    },
    "forest": {
      "observation": "The canopy is a connected dark mass with irregular hanging leaves above many slender overlapping stalks. Explicit bamboo nodes and clumping are requirements from the brief.",
      "implementation": "Build seeded groves of three to nine tapered culms with varied lean and internode lengths. Paint paired node lips, occasional side branches and layered lance-shaped leaf fans. Leave narrow mist channels between clumps.",
      "check": "Reject bare poles, generic tree silhouettes, regular picket spacing, identical leaf fans or a canopy too sparse to establish the immense dark wall."
    },
    "ground": {
      "observation": "The anchor uses a dark, narrow horizontal platform with broken underside marks and a pale reflected wash. The figure stands directly on its upper edge.",
      "implementation": "Align collision surfaces with rough ink-painted ledges, broken bamboo footbridges and low rises. Keep the opening run clear, then introduce reachable elevated paths with forgiving one-way landings and recovery ground. Add small contact shadows.",
      "check": "Reject floating feet, invisible collision edges, impossible jump gaps or an opening obstruction that prevents sustained rightward movement. Confirm a standing jump rises over 10 world units and returns."
    },
    "interface": {
      "observation": "The anchor places understated progress marks near the top and pale circular illustrated controls along the bottom. The objective and completion behavior are spec inferences.",
      "implementation": "Show a quiet title and device-specific start hint. Ask the player to gather five white paper cranes outlined in ink; display a crane icon and live count. Use arrow keys or A/D and Space, with illustrated holdable touch arrows and a jump button. Finish with a five-crane ink tableau and replay prompt.",
      "check": "Reject illegible hints, controls covering landings, missing touch feedback, ambiguous collectibles or absent completion. Verify click, tap, key and window.__umbral.start() begin play; confirm live telemetry, zero initial collected, five total and zero console errors."
    }
  }
}
