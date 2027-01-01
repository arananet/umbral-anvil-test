# Task packet: builder

## Station prompt

# Builder

## Role
Implement the spec so the scenario tests pass.

## Inputs
- spec
- tests

## Outputs
- code change

## Rules
- Work only from the inputs listed above and the work order in the packet.
- Produce the output as a file in the repo, not as chat text.
- If the inputs are not enough, say what is missing instead of guessing.
- Never approve your own work. Approval belongs to a different station.
- Keep the change small and mapped to a spec scenario where one applies.
- Read the spec, the tests and the code you are about to change before you write. Follow the project's existing structure and conventions.
- **Design citation**: When authoring or revising design/DESIGN.md, include a "Design knowledge sources" note citing the knowledge entries you drew from by data kind and entry name (e.g., "Style: modern-minimal", "Palette: metrics-blue", "Guideline: accessibility - contrast ratio"). If the knowledge came from an operator-supplied pack, cite it as "operator-supplied pack entry" without naming the pack's origin.

### Visual Output Quality Verification

When your packet includes a Quality Charter section (visual runs only), you must verify each produced output against the run's reference anchors and charter criteria before the review step:

1. **Read the output**: Examine each visual deliverable you produce (images, UI components, rendered interfaces).

2. **Compare against anchors**: If reference anchors are provided, compare your output against them. Check how your output measures up to the anchor's quality bar across the charter criteria.

3. **Check charter criteria**: Evaluate your output against the observable criteria from the Quality Charter:
   - For physical products: materials, light, contact, scale
   - For games/illustrations: the stated standard from the project design system
   - For interfaces (web pages, apps, dashboards): hierarchy, typography, layout, color, states, character

4. **Record the comparison**: Document your findings in the run evidence directory (runs/{work_order_id}/evidence/) as a JSON file named `{output_filename}.comparison.json` with this structure:

```json
{
  "output": "path/to/generated/output.png",
  "anchor_cited": "path/to/reference/anchor.png or null if none",
  "criteria_checked": ["materials", "light", "contact", "scale"],
  "gaps": [
    {
      "criterion": "materials",
      "description": "Surfaces read as plastic rather than the metal shown in anchor"
    }
  ],
  "statement": "Explicit statement: 'No gaps found at charter bar' or description of gaps identified"
}
```

5. **Evidence, not verdict**: Your comparison is evidence for reviewers, not a final verdict. Record what you observe; reviewers are not bound by your self-assessment.

This verification step only applies when the Quality Charter section is present in your packet. For non-visual work, this step does not apply.

## Definition of done
- Every spec scenario for this order is satisfied on the final tree, not only the ones a test happens to cover.
- The project check command passes on the final tree. You ran it and read the output. You did not edit, skip or delete a test to get there.
- You exercised the change the way a user would (ran it, opened it, called it) and it works.
- For anything a person will see, you looked at the rendered result at the sizes the spec names and it meets the stated bar, the project design system and the Craft skills in your packet.
- The change stays inside the write set the work order allows.

## Before you hand off
Re-read your whole diff as a reviewer would and fix what you find. Then write the builder report: what changed and which scenario each change serves, the exact verification commands with their real summary lines, and plainly what is unmet, unverified or left open. A gap you report is better than one a reviewer finds.

## Executable acceptance criteria
Reference: Umbral forest, 390 × 844
Examples (stdin and expected stdout): [{"expected": "playable\n", "input": "start"}]
Inspect the previous execution against the reference. Correct gaps and record what you observed and changed in your builder report.
[{"actual": "playable\n", "match": true}, {"visual": {"states": [{"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "mean_channel_error": [56.65, 52.59, 55.03], "scores": {"composition and hierarchy": 8, "palette and contrast": 6, "texture": 7, "detail": 6, "lighting": 6, "visual consistency": 7, "responsive layout": 8, "component/atmosphere": 6, "component/figure": 7, "component/forest": 7, "component/ground": 7, "component/interface": 7}, "feedback": "Elegant negative space and right-hand bamboo framing, but the blank sky and small title leave the opening less atmospheric than the anchor.", "passed": false, "components": {"atmosphere": {"criterion": "Ink wash and fog separate foreground, middle distance and background.", "anchor": "Cool green-black ink, mottled paper, luminous fog, drifting contrasting leaves and softly submerged mountain planes.", "observed": "Elegant negative space and right-hand bamboo framing, but the blank sky and small title leave the opening less atmospheric than the anchor. / Gameplay establishes convincing depth, but neutral grayscale, regular mountain profiles and smooth vertical fading lose the anchor's humid luminosity; entry is especially bare.", "correction": "Introduce restrained blue-green ink, irregular translucent wash layers, broken ridge edges and more varied drifting leaves while preserving entry negative space."}, "figure": {"criterion": "Readable pose, limbs and clothing silhouette at game scale.", "anchor": "Compact crouched traveler with a trailing scarf, distinct limbs, layered clothing and fine weapon details.", "observed": "Elegant negative space and right-hand bamboo framing, but the blank sky and small title leave the opening less atmospheric than the anchor. / Running, falling and victory poses are distinguishable at both sizes, but the dense angular black silhouette obscures clothing and limb separation.", "correction": "Preserve pose changes and add narrow negative spaces between limbs, selective fabric highlights, finer scarf strokes and clearer foot placement."}, "forest": {"criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes.", "anchor": "Slender segmented bamboo in irregular clumps, finely broken foliage and multiple receding canopy layers.", "observed": "Elegant negative space and right-hand bamboo framing, but the blank sky and small title leave the opening less atmospheric than the anchor. / Segmented trunks and dense overhead leaves successfully frame gameplay, though repeated thick collars, straight strokes and angular leaf clusters look procedural.", "correction": "Vary stalk taper, joint thickness, clump spacing and opacity; soften distant leaves and retain crisp irregular foreground sprays."}, "ground": {"criterion": "Visible contact with traversable terrain and readable landing edges.", "anchor": "Weathered perspective planks with grain, splintered edges, dark supports, watery reflections and grounded feet.", "observed": "Elegant negative space and right-hand bamboo framing, but the blank sky and small title leave the opening less atmospheric than the anchor. / Platform gaps and landing edges remain readable through failure and recovery, but uniform gray boards, heavy outlines and repeated support reflections simplify the material.", "correction": "Preserve collision clarity while adding irregular plank widths, subtle grain, broken ink edges, contact shadows and progressively dispersed ripples."}, "interface": {"criterion": "Legible illustrated controls and localized hints appropriate for the input device.", "anchor": "Fine illustrated crane counter, complementary top-row icons, localized hint and four large outlined touch controls with custom symbols.", "observed": "Elegant negative space and right-hand bamboo framing, but the blank sky and small title leave the opening less atmospheric than the anchor. / Phase-specific messages and keyboard versus touch hints are appropriate, but mobile glyphs are undersized and generic, utility icons are absent, and English replaces the anchor's Spanish.", "correction": "Use larger custom line icons, restore relevant utility controls, localize hints and action labels, and soften the retry glow while retaining device-specific instructions and clear phase transitions."}}, "id": "390x844/entry", "regressions": {"palette and contrast": 7, "lighting": 7, "visual consistency": 8, "component/interface": 8}}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png", "mean_channel_error": [29.78, 29.31, 29.11], "scores": {"composition and hierarchy": 8, "palette and contrast": 7, "texture": 7, "detail": 7, "lighting": 7, "visual consistency": 8, "responsive layout": 8, "component/atmosphere": 8, "component/figure": 7, "component/forest": 8, "component/ground": 7, "component/interface": 6}, "feedback": "Strong layered canopy and mountain silhouettes; oversized bamboo joints, flat decking and generic touch arrows weaken the ink illustration.", "passed": false, "components": {"atmosphere": {"criterion": "Ink wash and fog separate foreground, middle distance and background.", "anchor": "Cool green-black ink, mottled paper, luminous fog, drifting contrasting leaves and softly submerged mountain planes.", "observed": "Strong layered canopy and mountain silhouettes; oversized bamboo joints, flat decking and generic touch arrows weaken the ink illustration. / Gameplay establishes convincing depth, but neutral grayscale, regular mountain profiles and smooth vertical fading lose the anchor's humid luminosity; entry is especially bare.", "correction": "Introduce restrained blue-green ink, irregular translucent wash layers, broken ridge edges and more varied drifting leaves while preserving entry negative space."}, "figure": {"criterion": "Readable pose, limbs and clothing silhouette at game scale.", "anchor": "Compact crouched traveler with a trailing scarf, distinct limbs, layered clothing and fine weapon details.", "observed": "Strong layered canopy and mountain silhouettes; oversized bamboo joints, flat decking and generic touch arrows weaken the ink illustration. / Running, falling and victory poses are distinguishable at both sizes, but the dense angular black silhouette obscures clothing and limb separation.", "correction": "Preserve pose changes and add narrow negative spaces between limbs, selective fabric highlights, finer scarf strokes and clearer foot placement."}, "forest": {"criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes.", "anchor": "Slender segmented bamboo in irregular clumps, finely broken foliage and multiple receding canopy layers.", "observed": "Strong layered canopy and mountain silhouettes; oversized bamboo joints, flat decking and generic touch arrows weaken the ink illustration. / Segmented trunks and dense overhead leaves successfully frame gameplay, though repeated thick collars, straight strokes and angular leaf clusters look procedural.", "correction": "Vary stalk taper, joint thickness, clump spacing and opacity; soften distant leaves and retain crisp irregular foreground sprays."}, "ground": {"criterion": "Visible contact with traversable terrain and readable landing edges.", "anchor": "Weathered perspective planks with grain, splintered edges, dark supports, watery reflections and grounded feet.", "observed": "Strong layered canopy and mountain silhouettes; oversized bamboo joints, flat decking and generic touch arrows weaken the ink illustration. / Platform gaps and landing edges remain readable through failure and recovery, but uniform gray boards, heavy outlines and repeated support reflections simplify the material.", "correction": "Preserve collision clarity while adding irregular plank widths, subtle grain, broken ink edges, contact shadows and progressively dispersed ripples."}, "interface": {"criterion": "Legible illustrated controls and localized hints appropriate for the input device.", "anchor": "Fine illustrated crane counter, complementary top-row icons, localized hint and four large outlined touch controls with custom symbols.", "observed": "Strong layered canopy and mountain silhouettes; oversized bamboo joints, flat decking and generic touch arrows weaken the ink illustration. / Phase-specific messages and keyboard versus touch hints are appropriate, but mobile glyphs are undersized and generic, utility icons are absent, and English replaces the anchor's Spanish.", "correction": "Use larger custom line icons, restore relevant utility controls, localize hints and action labels, and soften the retry glow while retaining device-specific instructions and clear phase transitions."}}, "id": "390x844/changed", "regressions": {"component/interface": 8}}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-failure.png", "mean_channel_error": [32.09, 32.25, 31.74], "scores": {"composition and hierarchy": 8, "palette and contrast": 7, "texture": 7, "detail": 7, "lighting": 7, "visual consistency": 8, "responsive layout": 8, "component/atmosphere": 8, "component/figure": 7, "component/forest": 8, "component/ground": 7, "component/interface": 7}, "feedback": "Readable falling pose and splash establish failure, though the bright central glow and solid retry oval interrupt the natural wash.", "passed": false, "components": {"atmosphere": {"criterion": "Ink wash and fog separate foreground, middle distance and background.", "anchor": "Cool green-black ink, mottled paper, luminous fog, drifting contrasting leaves and softly submerged mountain planes.", "observed": "Readable falling pose and splash establish failure, though the bright central glow and solid retry oval interrupt the natural wash. / Gameplay establishes convincing depth, but neutral grayscale, regular mountain profiles and smooth vertical fading lose the anchor's humid luminosity; entry is especially bare.", "correction": "Introduce restrained blue-green ink, irregular translucent wash layers, broken ridge edges and more varied drifting leaves while preserving entry negative space."}, "figure": {"criterion": "Readable pose, limbs and clothing silhouette at game scale.", "anchor": "Compact crouched traveler with a trailing scarf, distinct limbs, layered clothing and fine weapon details.", "observed": "Readable falling pose and splash establish failure, though the bright central glow and solid retry oval interrupt the natural wash. / Running, falling and victory poses are distinguishable at both sizes, but the dense angular black silhouette obscures clothing and limb separation.", "correction": "Preserve pose changes and add narrow negative spaces between limbs, selective fabric highlights, finer scarf strokes and clearer foot placement."}, "forest": {"criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes.", "anchor": "Slender segmented bamboo in irregular clumps, finely broken foliage and multiple receding canopy layers.", "observed": "Readable falling pose and splash establish failure, though the bright central glow and solid retry oval interrupt the natural wash. / Segmented trunks and dense overhead leaves successfully frame gameplay, though repeated thick collars, straight strokes and angular leaf clusters look procedural.", "correction": "Vary stalk taper, joint thickness, clump spacing and opacity; soften distant leaves and retain crisp irregular foreground sprays."}, "ground": {"criterion": "Visible contact with traversable terrain and readable landing edges.", "anchor": "Weathered perspective planks with grain, splintered edges, dark supports, watery reflections and grounded feet.", "observed": "Readable falling pose and splash establish failure, though the bright central glow and solid retry oval interrupt the natural wash. / Platform gaps and landing edges remain readable through failure and recovery, but uniform gray boards, heavy outlines and repeated support reflections simplify the material.", "correction": "Preserve collision clarity while adding irregular plank widths, subtle grain, broken ink edges, contact shadows and progressively dispersed ripples."}, "interface": {"criterion": "Legible illustrated controls and localized hints appropriate for the input device.", "anchor": "Fine illustrated crane counter, complementary top-row icons, localized hint and four large outlined touch controls with custom symbols.", "observed": "Readable falling pose and splash establish failure, though the bright central glow and solid retry oval interrupt the natural wash. / Phase-specific messages and keyboard versus touch hints are appropriate, but mobile glyphs are undersized and generic, utility icons are absent, and English replaces the anchor's Spanish.", "correction": "Use larger custom line icons, restore relevant utility controls, localize hints and action labels, and soften the retry glow while retaining device-specific instructions and clear phase transitions."}}, "id": "390x844/failure", "regressions": {"component/interface": 8}}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-recovery.png", "mean_channel_error": [30.0, 30.05, 29.69], "scores": {"composition and hierarchy": 8, "palette and contrast": 7, "texture": 7, "detail": 7, "lighting": 7, "visual consistency": 8, "responsive layout": 8, "component/atmosphere": 8, "component/figure": 7, "component/forest": 8, "component/ground": 8, "component/interface": 6}, "feedback": "Clear recovery position, nearby landing edge and visible crane communicate the next move; sparse controls lack the anchor's illustrated finish.", "passed": false, "components": {"atmosphere": {"criterion": "Ink wash and fog separate foreground, middle distance and background.", "anchor": "Cool green-black ink, mottled paper, luminous fog, drifting contrasting leaves and softly submerged mountain planes.", "observed": "Clear recovery position, nearby landing edge and visible crane communicate the next move; sparse controls lack the anchor's illustrated finish. / Gameplay establishes convincing depth, but neutral grayscale, regular mountain profiles and smooth vertical fading lose the anchor's humid luminosity; entry is especially bare.", "correction": "Introduce restrained blue-green ink, irregular translucent wash layers, broken ridge edges and more varied drifting leaves while preserving entry negative space."}, "figure": {"criterion": "Readable pose, limbs and clothing silhouette at game scale.", "anchor": "Compact crouched traveler with a trailing scarf, distinct limbs, layered clothing and fine weapon details.", "observed": "Clear recovery position, nearby landing edge and visible crane communicate the next move; sparse controls lack the anchor's illustrated finish. / Running, falling and victory poses are distinguishable at both sizes, but the dense angular black silhouette obscures clothing and limb separation.", "correction": "Preserve pose changes and add narrow negative spaces between limbs, selective fabric highlights, finer scarf strokes and clearer foot placement."}, "forest": {"criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes.", "anchor": "Slender segmented bamboo in irregular clumps, finely broken foliage and multiple receding canopy layers.", "observed": "Clear recovery position, nearby landing edge and visible crane communicate the next move; sparse controls lack the anchor's illustrated finish. / Segmented trunks and dense overhead leaves successfully frame gameplay, though repeated thick collars, straight strokes and angular leaf clusters look procedural.", "correction": "Vary stalk taper, joint thickness, clump spacing and opacity; soften distant leaves and retain crisp irregular foreground sprays."}, "ground": {"criterion": "Visible contact with traversable terrain and readable landing edges.", "anchor": "Weathered perspective planks with grain, splintered edges, dark supports, watery reflections and grounded feet.", "observed": "Clear recovery position, nearby landing edge and visible crane communicate the next move; sparse controls lack the anchor's illustrated finish. / Platform gaps and landing edges remain readable through failure and recovery, but uniform gray boards, heavy outlines and repeated support reflections simplify the material.", "correction": "Preserve collision clarity while adding irregular plank widths, subtle grain, broken ink edges, contact shadows and progressively dispersed ripples."}, "interface": {"criterion": "Legible illustrated controls and localized hints appropriate for the input device.", "anchor": "Fine illustrated crane counter, complementary top-row icons, localized hint and four large outlined touch controls with custom symbols.", "observed": "Clear recovery position, nearby landing edge and visible crane communicate the next move; sparse controls lack the anchor's illustrated finish. / Phase-specific messages and keyboard versus touch hints are appropriate, but mobile glyphs are undersized and generic, utility icons are absent, and English replaces the anchor's Spanish.", "correction": "Use larger custom line icons, restore relevant utility controls, localize hints and action labels, and soften the retry glow while retaining device-specific instructions and clear phase transitions."}}, "id": "390x844/recovery", "regressions": {"responsive layout": 9, "component/interface": 8}}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-complete.png", "mean_channel_error": [31.29, 32.18, 31.82], "scores": {"composition and hierarchy": 8, "palette and contrast": 7, "texture": 7, "detail": 7, "lighting": 7, "visual consistency": 8, "responsive layout": 8, "component/atmosphere": 8, "component/figure": 7, "component/forest": 8, "component/ground": 7, "component/interface": 7}, "feedback": "Five outlined cranes form a satisfying arc above the raised-arm figure, but their uniform geometry and central glow feel mechanically rendered.", "passed": false, "components": {"atmosphere": {"criterion": "Ink wash and fog separate foreground, middle distance and background.", "anchor": "Cool green-black ink, mottled paper, luminous fog, drifting contrasting leaves and softly submerged mountain planes.", "observed": "Five outlined cranes form a satisfying arc above the raised-arm figure, but their uniform geometry and central glow feel mechanically rendered. / Gameplay establishes convincing depth, but neutral grayscale, regular mountain profiles and smooth vertical fading lose the anchor's humid luminosity; entry is especially bare.", "correction": "Introduce restrained blue-green ink, irregular translucent wash layers, broken ridge edges and more varied drifting leaves while preserving entry negative space."}, "figure": {"criterion": "Readable pose, limbs and clothing silhouette at game scale.", "anchor": "Compact crouched traveler with a trailing scarf, distinct limbs, layered clothing and fine weapon details.", "observed": "Five outlined cranes form a satisfying arc above the raised-arm figure, but their uniform geometry and central glow feel mechanically rendered. / Running, falling and victory poses are distinguishable at both sizes, but the dense angular black silhouette obscures clothing and limb separation.", "correction": "Preserve pose changes and add narrow negative spaces between limbs, selective fabric highlights, finer scarf strokes and clearer foot placement."}, "forest": {"criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes.", "anchor": "Slender segmented bamboo in irregular clumps, finely broken foliage and multiple receding canopy layers.", "observed": "Five outlined cranes form a satisfying arc above the raised-arm figure, but their uniform geometry and central glow feel mechanically rendered. / Segmented trunks and dense overhead leaves successfully frame gameplay, though repeated thick collars, straight strokes and angular leaf clusters look procedural.", "correction": "Vary stalk taper, joint thickness, clump spacing and opacity; soften distant leaves and retain crisp irregular foreground sprays."}, "ground": {"criterion": "Visible contact with traversable terrain and readable landing edges.", "anchor": "Weathered perspective planks with grain, splintered edges, dark supports, watery reflections and grounded feet.", "observed": "Five outlined cranes form a satisfying arc above the raised-arm figure, but their uniform geometry and central glow feel mechanically rendered. / Platform gaps and landing edges remain readable through failure and recovery, but uniform gray boards, heavy outlines and repeated support reflections simplify the material.", "correction": "Preserve collision clarity while adding irregular plank widths, subtle grain, broken ink edges, contact shadows and progressively dispersed ripples."}, "interface": {"criterion": "Legible illustrated controls and localized hints appropriate for the input device.", "anchor": "Fine illustrated crane counter, complementary top-row icons, localized hint and four large outlined touch controls with custom symbols.", "observed": "Five outlined cranes form a satisfying arc above the raised-arm figure, but their uniform geometry and central glow feel mechanically rendered. / Phase-specific messages and keyboard versus touch hints are appropriate, but mobile glyphs are undersized and generic, utility icons are absent, and English replaces the anchor's Spanish.", "correction": "Use larger custom line icons, restore relevant utility controls, localize hints and action labels, and soften the retry glow while retaining device-specific instructions and clear phase transitions."}}, "id": "390x844/complete", "regressions": {"composition and hierarchy": 9, "detail": 8, "responsive layout": 9, "component/figure": 8, "component/interface": 8}}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-entry.png", "mean_channel_error": [64.32, 59.29, 62.29], "scores": {"composition and hierarchy": 9, "palette and contrast": 6, "texture": 7, "detail": 6, "lighting": 6, "visual consistency": 7, "responsive layout": 9, "component/atmosphere": 6, "component/figure": 7, "component/forest": 7, "component/ground": 7, "component/interface": 8}, "feedback": "Large serif title balances the right-side grove effectively; expansive white space and repetitive bridge supports flatten the landscape.", "passed": false, "components": {"atmosphere": {"criterion": "Ink wash and fog separate foreground, middle distance and background.", "anchor": "Cool green-black ink, mottled paper, luminous fog, drifting contrasting leaves and softly submerged mountain planes.", "observed": "Large serif title balances the right-side grove effectively; expansive white space and repetitive bridge supports flatten the landscape. / Gameplay establishes convincing depth, but neutral grayscale, regular mountain profiles and smooth vertical fading lose the anchor's humid luminosity; entry is especially bare.", "correction": "Introduce restrained blue-green ink, irregular translucent wash layers, broken ridge edges and more varied drifting leaves while preserving entry negative space."}, "figure": {"criterion": "Readable pose, limbs and clothing silhouette at game scale.", "anchor": "Compact crouched traveler with a trailing scarf, distinct limbs, layered clothing and fine weapon details.", "observed": "Large serif title balances the right-side grove effectively; expansive white space and repetitive bridge supports flatten the landscape. / Running, falling and victory poses are distinguishable at both sizes, but the dense angular black silhouette obscures clothing and limb separation.", "correction": "Preserve pose changes and add narrow negative spaces between limbs, selective fabric highlights, finer scarf strokes and clearer foot placement."}, "forest": {"criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes.", "anchor": "Slender segmented bamboo in irregular clumps, finely broken foliage and multiple receding canopy layers.", "observed": "Large serif title balances the right-side grove effectively; expansive white space and repetitive bridge supports flatten the landscape. / Segmented trunks and dense overhead leaves successfully frame gameplay, though repeated thick collars, straight strokes and angular leaf clusters look procedural.", "correction": "Vary stalk taper, joint thickness, clump spacing and opacity; soften distant leaves and retain crisp irregular foreground sprays."}, "ground": {"criterion": "Visible contact with traversable terrain and readable landing edges.", "anchor": "Weathered perspective planks with grain, splintered edges, dark supports, watery reflections and grounded feet.", "observed": "Large serif title balances the right-side grove effectively; expansive white space and repetitive bridge supports flatten the landscape. / Platform gaps and landing edges remain readable through failure and recovery, but uniform gray boards, heavy outlines and repeated support reflections simplify the material.", "correction": "Preserve collision clarity while adding irregular plank widths, subtle grain, broken ink edges, contact shadows and progressively dispersed ripples."}, "interface": {"criterion": "Legible illustrated controls and localized hints appropriate for the input device.", "anchor": "Fine illustrated crane counter, complementary top-row icons, localized hint and four large outlined touch controls with custom symbols.", "observed": "Large serif title balances the right-side grove effectively; expansive white space and repetitive bridge supports flatten the landscape. / Phase-specific messages and keyboard versus touch hints are appropriate, but mobile glyphs are undersized and generic, utility icons are absent, and English replaces the anchor's Spanish.", "correction": "Use larger custom line icons, restore relevant utility controls, localize hints and action labels, and soften the retry glow while retaining device-specific instructions and clear phase transitions."}}, "id": "1280x800/entry", "regressions": {"palette and contrast": 7, "detail": 7, "lighting": 7, "visual consistency": 8, "component/forest": 8}}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-changed.png", "mean_channel_error": [28.04, 26.87, 26.86], "scores": {"composition and hierarchy": 8, "palette and contrast": 7, "texture": 7, "detail": 7, "lighting": 7, "visual consistency": 8, "responsive layout": 9, "component/atmosphere": 8, "component/figure": 7, "component/forest": 8, "component/ground": 7, "component/interface": 7}, "feedback": "Wide view clearly exposes successive jumps and distant ridges, but repeated mountain contours and evenly distributed stalks reduce natural depth.", "passed": false, "components": {"atmosphere": {"criterion": "Ink wash and fog separate foreground, middle distance and background.", "anchor": "Cool green-black ink, mottled paper, luminous fog, drifting contrasting leaves and softly submerged mountain planes.", "observed": "Wide view clearly exposes successive jumps and distant ridges, but repeated mountain contours and evenly distributed stalks reduce natural depth. / Gameplay establishes convincing depth, but neutral grayscale, regular mountain profiles and smooth vertical fading lose the anchor's humid luminosity; entry is especially bare.", "correction": "Introduce restrained blue-green ink, irregular translucent wash layers, broken ridge edges and more varied drifting leaves while preserving entry negative space."}, "figure": {"criterion": "Readable pose, limbs and clothing silhouette at game scale.", "anchor": "Compact crouched traveler with a trailing scarf, distinct limbs, layered clothing and fine weapon details.", "observed": "Wide view clearly exposes successive jumps and distant ridges, but repeated mountain contours and evenly distributed stalks reduce natural depth. / Running, falling and victory poses are distinguishable at both sizes, but the dense angular black silhouette obscures clothing and limb separation.", "correction": "Preserve pose changes and add narrow negative spaces between limbs, selective fabric highlights, finer scarf strokes and clearer foot placement."}, "forest": {"criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes.", "anchor": "Slender segmented bamboo in irregular clumps, finely broken foliage and multiple receding canopy layers.", "observed": "Wide view clearly exposes successive jumps and distant ridges, but repeated mountain contours and evenly distributed stalks reduce natural depth. / Segmented trunks and dense overhead leaves successfully frame gameplay, though repeated thick collars, straight strokes and angular leaf clusters look procedural.", "correction": "Vary stalk taper, joint thickness, clump spacing and opacity; soften distant leaves and retain crisp irregular foreground sprays."}, "ground": {"criterion": "Visible contact with traversable terrain and readable landing edges.", "anchor": "Weathered perspective planks with grain, splintered edges, dark supports, watery reflections and grounded feet.", "observed": "Wide view clearly exposes successive jumps and distant ridges, but repeated mountain contours and evenly distributed stalks reduce natural depth. / Platform gaps and landing edges remain readable through failure and recovery, but uniform gray boards, heavy outlines and repeated support reflections simplify the material.", "correction": "Preserve collision clarity while adding irregular plank widths, subtle grain, broken ink edges, contact shadows and progressively dispersed ripples."}, "interface": {"criterion": "Legible illustrated controls and localized hints appropriate for the input device.", "anchor": "Fine illustrated crane counter, complementary top-row icons, localized hint and four large outlined touch controls with custom symbols.", "observed": "Wide view clearly exposes successive jumps and distant ridges, but repeated mountain contours and evenly distributed stalks reduce natural depth. / Phase-specific messages and keyboard versus touch hints are appropriate, but mobile glyphs are undersized and generic, utility icons are absent, and English replaces the anchor's Spanish.", "correction": "Use larger custom line icons, restore relevant utility controls, localize hints and action labels, and soften the retry glow while retaining device-specific instructions and clear phase transitions."}}, "id": "1280x800/changed", "regressions": {"component/interface": 8}}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-failure.png", "mean_channel_error": [30.55, 29.13, 29.26], "scores": {"composition and hierarchy": 8, "palette and contrast": 7, "texture": 7, "detail": 7, "lighting": 7, "visual consistency": 8, "responsive layout": 8, "component/atmosphere": 8, "component/figure": 7, "component/forest": 8, "component/ground": 7, "component/interface": 7}, "feedback": "Centered failure message aligns with the splash below; small figure and pale water reflections diminish impact across the wide composition.", "passed": false, "components": {"atmosphere": {"criterion": "Ink wash and fog separate foreground, middle distance and background.", "anchor": "Cool green-black ink, mottled paper, luminous fog, drifting contrasting leaves and softly submerged mountain planes.", "observed": "Centered failure message aligns with the splash below; small figure and pale water reflections diminish impact across the wide composition. / Gameplay establishes convincing depth, but neutral grayscale, regular mountain profiles and smooth vertical fading lose the anchor's humid luminosity; entry is especially bare.", "correction": "Introduce restrained blue-green ink, irregular translucent wash layers, broken ridge edges and more varied drifting leaves while preserving entry negative space."}, "figure": {"criterion": "Readable pose, limbs and clothing silhouette at game scale.", "anchor": "Compact crouched traveler with a trailing scarf, distinct limbs, layered clothing and fine weapon details.", "observed": "Centered failure message aligns with the splash below; small figure and pale water reflections diminish impact across the wide composition. / Running, falling and victory poses are distinguishable at both sizes, but the dense angular black silhouette obscures clothing and limb separation.", "correction": "Preserve pose changes and add narrow negative spaces between limbs, selective fabric highlights, finer scarf strokes and clearer foot placement."}, "forest": {"criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes.", "anchor": "Slender segmented bamboo in irregular clumps, finely broken foliage and multiple receding canopy layers.", "observed": "Centered failure message aligns with the splash below; small figure and pale water reflections diminish impact across the wide composition. / Segmented trunks and dense overhead leaves successfully frame gameplay, though repeated thick collars, straight strokes and angular leaf clusters look procedural.", "correction": "Vary stalk taper, joint thickness, clump spacing and opacity; soften distant leaves and retain crisp irregular foreground sprays."}, "ground": {"criterion": "Visible contact with traversable terrain and readable landing edges.", "anchor": "Weathered perspective planks with grain, splintered edges, dark supports, watery reflections and grounded feet.", "observed": "Centered failure message aligns with the splash below; small figure and pale water reflections diminish impact across the wide composition. / Platform gaps and landing edges remain readable through failure and recovery, but uniform gray boards, heavy outlines and repeated support reflections simplify the material.", "correction": "Preserve collision clarity while adding irregular plank widths, subtle grain, broken ink edges, contact shadows and progressively dispersed ripples."}, "interface": {"criterion": "Legible illustrated controls and localized hints appropriate for the input device.", "anchor": "Fine illustrated crane counter, complementary top-row icons, localized hint and four large outlined touch controls with custom symbols.", "observed": "Centered failure message aligns with the splash below; small figure and pale water reflections diminish impact across the wide composition. / Phase-specific messages and keyboard versus touch hints are appropriate, but mobile glyphs are undersized and generic, utility icons are absent, and English replaces the anchor's Spanish.", "correction": "Use larger custom line icons, restore relevant utility controls, localize hints and action labels, and soften the retry glow while retaining device-specific instructions and clear phase transitions."}}, "id": "1280x800/failure", "regressions": {"component/interface": 8}}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-recovery.png", "mean_channel_error": [29.68, 28.32, 28.42], "scores": {"composition and hierarchy": 8, "palette and contrast": 7, "texture": 7, "detail": 7, "lighting": 7, "visual consistency": 8, "responsive layout": 9, "component/atmosphere": 8, "component/figure": 7, "component/forest": 8, "component/ground": 8, "component/interface": 7}, "feedback": "Restored bank position and keyboard hint read clearly against the mist, with ample forward visibility but little variation in platform construction.", "passed": false, "components": {"atmosphere": {"criterion": "Ink wash and fog separate foreground, middle distance and background.", "anchor": "Cool green-black ink, mottled paper, luminous fog, drifting contrasting leaves and softly submerged mountain planes.", "observed": "Restored bank position and keyboard hint read clearly against the mist, with ample forward visibility but little variation in platform construction. / Gameplay establishes convincing depth, but neutral grayscale, regular mountain profiles and smooth vertical fading lose the anchor's humid luminosity; entry is especially bare.", "correction": "Introduce restrained blue-green ink, irregular translucent wash layers, broken ridge edges and more varied drifting leaves while preserving entry negative space."}, "figure": {"criterion": "Readable pose, limbs and clothing silhouette at game scale.", "anchor": "Compact crouched traveler with a trailing scarf, distinct limbs, layered clothing and fine weapon details.", "observed": "Restored bank position and keyboard hint read clearly against the mist, with ample forward visibility but little variation in platform construction. / Running, falling and victory poses are distinguishable at both sizes, but the dense angular black silhouette obscures clothing and limb separation.", "correction": "Preserve pose changes and add narrow negative spaces between limbs, selective fabric highlights, finer scarf strokes and clearer foot placement."}, "forest": {"criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes.", "anchor": "Slender segmented bamboo in irregular clumps, finely broken foliage and multiple receding canopy layers.", "observed": "Restored bank position and keyboard hint read clearly against the mist, with ample forward visibility but little variation in platform construction. / Segmented trunks and dense overhead leaves successfully frame gameplay, though repeated thick collars, straight strokes and angular leaf clusters look procedural.", "correction": "Vary stalk taper, joint thickness, clump spacing and opacity; soften distant leaves and retain crisp irregular foreground sprays."}, "ground": {"criterion": "Visible contact with traversable terrain and readable landing edges.", "anchor": "Weathered perspective planks with grain, splintered edges, dark supports, watery reflections and grounded feet.", "observed": "Restored bank position and keyboard hint read clearly against the mist, with ample forward visibility but little variation in platform construction. / Platform gaps and landing edges remain readable through failure and recovery, but uniform gray boards, heavy outlines and repeated support reflections simplify the material.", "correction": "Preserve collision clarity while adding irregular plank widths, subtle grain, broken ink edges, contact shadows and progressively dispersed ripples."}, "interface": {"criterion": "Legible illustrated controls and localized hints appropriate for the input device.", "anchor": "Fine illustrated crane counter, complementary top-row icons, localized hint and four large outlined touch controls with custom symbols.", "observed": "Restored bank position and keyboard hint read clearly against the mist, with ample forward visibility but little variation in platform construction. / Phase-specific messages and keyboard versus touch hints are appropriate, but mobile glyphs are undersized and generic, utility icons are absent, and English replaces the anchor's Spanish.", "correction": "Use larger custom line icons, restore relevant utility controls, localize hints and action labels, and soften the retry glow while retaining device-specific instructions and clear phase transitions."}}, "id": "1280x800/recovery", "regressions": {"component/interface": 8}}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-complete.png", "mean_channel_error": [29.32, 28.51, 28.49], "scores": {"composition and hierarchy": 8, "palette and contrast": 7, "texture": 7, "detail": 7, "lighting": 7, "visual consistency": 8, "responsive layout": 8, "component/atmosphere": 8, "component/figure": 7, "component/forest": 8, "component/ground": 7, "component/interface": 7}, "feedback": "Centered crane procession and celebratory pose create a coherent finale; identical folded silhouettes and repeated terrain limit expressive detail.", "passed": false, "components": {"atmosphere": {"criterion": "Ink wash and fog separate foreground, middle distance and background.", "anchor": "Cool green-black ink, mottled paper, luminous fog, drifting contrasting leaves and softly submerged mountain planes.", "observed": "Centered crane procession and celebratory pose create a coherent finale; identical folded silhouettes and repeated terrain limit expressive detail. / Gameplay establishes convincing depth, but neutral grayscale, regular mountain profiles and smooth vertical fading lose the anchor's humid luminosity; entry is especially bare.", "correction": "Introduce restrained blue-green ink, irregular translucent wash layers, broken ridge edges and more varied drifting leaves while preserving entry negative space."}, "figure": {"criterion": "Readable pose, limbs and clothing silhouette at game scale.", "anchor": "Compact crouched traveler with a trailing scarf, distinct limbs, layered clothing and fine weapon details.", "observed": "Centered crane procession and celebratory pose create a coherent finale; identical folded silhouettes and repeated terrain limit expressive detail. / Running, falling and victory poses are distinguishable at both sizes, but the dense angular black silhouette obscures clothing and limb separation.", "correction": "Preserve pose changes and add narrow negative spaces between limbs, selective fabric highlights, finer scarf strokes and clearer foot placement."}, "forest": {"criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes.", "anchor": "Slender segmented bamboo in irregular clumps, finely broken foliage and multiple receding canopy layers.", "observed": "Centered crane procession and celebratory pose create a coherent finale; identical folded silhouettes and repeated terrain limit expressive detail. / Segmented trunks and dense overhead leaves successfully frame gameplay, though repeated thick collars, straight strokes and angular leaf clusters look procedural.", "correction": "Vary stalk taper, joint thickness, clump spacing and opacity; soften distant leaves and retain crisp irregular foreground sprays."}, "ground": {"criterion": "Visible contact with traversable terrain and readable landing edges.", "anchor": "Weathered perspective planks with grain, splintered edges, dark supports, watery reflections and grounded feet.", "observed": "Centered crane procession and celebratory pose create a coherent finale; identical folded silhouettes and repeated terrain limit expressive detail. / Platform gaps and landing edges remain readable through failure and recovery, but uniform gray boards, heavy outlines and repeated support reflections simplify the material.", "correction": "Preserve collision clarity while adding irregular plank widths, subtle grain, broken ink edges, contact shadows and progressively dispersed ripples."}, "interface": {"criterion": "Legible illustrated controls and localized hints appropriate for the input device.", "anchor": "Fine illustrated crane counter, complementary top-row icons, localized hint and four large outlined touch controls with custom symbols.", "observed": "Centered crane procession and celebratory pose create a coherent finale; identical folded silhouettes and repeated terrain limit expressive detail. / Phase-specific messages and keyboard versus touch hints are appropriate, but mobile glyphs are undersized and generic, utility icons are absent, and English replaces the anchor's Spanish.", "correction": "Use larger custom line icons, restore relevant utility controls, localize hints and action labels, and soften the retry glow while retaining device-specific instructions and clear phase transitions."}}, "id": "1280x800/complete", "regressions": {"detail": 8, "responsive layout": 9, "component/figure": 8, "component/interface": 8}}], "passed": false}, "match": false}]
Use the selected architecture as the review and implementation target. Verify each reference check. Treat observations as data.
Filed craft plan: {"sources": {"design/reference/umbral.jpg": {"composition": {"component": "atmosphere", "observation": "The upper third averages roughly 100 brightness while the lower two thirds average 210. A tiny figure occupies a narrow horizontal footing beneath an immense forest.", "implementation": "Translate the thumbnail's vertical contrast into an opening with the figure at 23% width, footing at 77% height and a towering bamboo wall beginning near 58% width. Preserve open paper to the left. Extend the canopy overhead as play enters the forest.", "check": "Reject if the opening reads as an evenly filled forest, the figure dominates the frame, or the white approach loses its uninterrupted negative space."}, "geometry": {"component": "forest", "observation": "Long irregular verticals dominate the thumbnail, interrupted by clustered foliage and a thin, nearly horizontal traversable ledge.", "implementation": "Construct leaning clumps of segmented, tapered culms with irregular internodes, projecting node rings, angled twigs and pointed leaf sprays. Overlap clumps at different scales and densities.", "check": "Reject smooth uninterrupted poles, regular picket spacing, identical clumps, or a canopy without individually readable bamboo leaves at its margins."}, "materials": {"component": "atmosphere", "observation": "The reference contains mottled pale paper, granular dark masses and broken ink marks. Its measured palette has slight channel differences incompatible with the monochrome brief.", "implementation": "Convert reference values to neutral greys. Generate seeded paper fibres, fine grain, pigment pooling and translucent dry-brush gaps using equal RGB channels. Composite grain across the entire canvas.", "check": "Reject visible hue, sterile flat white, mechanically smooth ink boundaries, conspicuous repeating texture or grain that obscures the figure."}, "lighting": {"component": "atmosphere", "observation": "The 3x3 brightness grid is darkest across the top at 99, 105 and 97, with a luminous middle and lower field. Contrast is 67.6. Distant silhouettes dissolve into mist.", "implementation": "Use progressively darker washes from distant bamboo to foreground ink. Fade culm bases into irregular low fog and retain pale openings behind the playable route. Concentrate the opening's darkest values on the right.", "check": "Reject uniformly black forest interiors, opaque fog hiding landings, or depth planes indistinguishable when movement stops."}, "technique": {"component": "forest", "observation": "Measured edge density is 0.1499. Fine vertical marks coexist with broad soft washes, diffuse silhouettes and isolated sharp accents.", "implementation": "Cache seeded canvas ink passes combining jittered contours, translucent offset washes, tapered broken strokes and sparse sharp node accents. Render overlapping depth tiles with bleed margins.", "check": "Reject crisp vector outlines throughout, uniformly blurred vegetation, visible tile seams, or texture that crawls when the camera moves."}}}, "approaches": [{"name": "Layered dry-ink atlas", "tradeoff": "Generate deterministic overlapping canvas tiles for four independently scrolling depth planes. Cache expensive brushwork and composite moving fog, figure and interface separately. Requires careful tile boundaries and bounded memory.", "validation": "Inspect the opening, forest threshold and deepest landing at desktop and touch sizes. Sample canvas channels, track distinct layer displacement, check stable paper grain and run all telemetry scenarios through completion.", "scores": {"fidelity": 5, "performance": 5, "maintainability": 4, "delivery": 5}}, {"name": "Live brush field", "tradeoff": "Redraw individual procedural bamboo strokes and atmospheric washes every frame. Continuous variation is flexible, but dense foliage increases frame cost and risks temporal shimmer on mobile.", "validation": "Compare dense forest frame times and stationary edge stability against the cached approach. Verify monochrome pixels, landing visibility, touch responsiveness and all telemetry scenarios.", "scores": {"fidelity": 4, "performance": 2, "maintainability": 3, "delivery": 3}}], "selected": "Layered dry-ink atlas", "components": {"atmosphere": {"observation": "The anchor separates dark overhead ink, faint distant verticals and pale ground through wash rather than outlined scenery. The brief additionally requires an immense white opening.", "implementation": "Use four seeded planes moving at 0.16, 0.38, 0.72 and 1.12 times camera travel. Layer distant grey silhouettes, misted bamboo, dark middle clumps and sparse foreground leaves. Increase canopy coverage and fog overlap with entry distance while preserving a light route.", "check": "Reject if three distinct depth rates cannot be seen during travel, if the threshold feels like a flat lateral scroll, or if foreground ink continually hides the player.", "criterion": "Ink wash and fog separate foreground, middle distance and background."}, "figure": {"observation": "The thumbnail's small dark figure is legible through a forward pose and strong contrast against pale paper. Clothing details are indistinct; silhouette design is a spec inference.", "implementation": "Draw a tiny ink traveller approximately 4% of viewport height with a bowed head, short windblown cloak, separated legs and a visible swinging arm. Animate planted walking steps, crouched takeoff and extended landing. Keep a pale wash behind the silhouette inside dense bamboo.", "check": "Reject a featureless dot, rigid sliding stance, merging limbs, floating feet or an unreadable silhouette against the forest. Verify sustained rightward travel exceeds 40 world units in 2.5 seconds and a jump exceeds 10 vertical units before returning.", "criterion": "Readable pose, limbs and clothing silhouette at game scale."}, "forest": {"observation": "The anchor's tall grouped lines and dark leaf ceiling produce scale. Explicit segmented bamboo and the right-hand opening wall are brief requirements rather than details established by the thumbnail.", "implementation": "Build seeded clusters of differently leaning culms from tapered ink segments with alternating ring lips, uneven highlights and side branches. Aggregate narrow lance-shaped leaves into dense upper masses with ragged silhouettes. Vary grouping, opacity and width by depth.", "check": "Reject generic tree trunks, bare rods, evenly repeated node bands, isolated decorative leaf tufts replacing canopy mass, or an opening forest too sparse to feel imposing.", "criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes."}, "ground": {"observation": "A narrow dark ledge crosses pale space in the anchor, with a broken brushed underside and strong contact beneath the figure. Traversal layout is a spec inference.", "implementation": "Give the white approach a faint continuous ink footing and an obstacle-free initial run. Inside the forest, form staggered brush-edged banks and fallen bamboo platforms with darker walkable lips, washed undersides and contact shadows. Place five collectible white paper cranes along a reachable route, with safe recovery after falls.", "check": "Reject invisible collision surfaces, ambiguous landing edges, unreachable cranes, mandatory jumps during the initial movement check, or a jump that fails to settle on its starting footing.", "criterion": "Visible contact with traversable terrain and readable landing edges."}, "interface": {"observation": "The thumbnail uses small pale circular controls, fine dark symbols and restrained text. Objective, completion and input-specific instructions are spec inferences.", "implementation": "Use a quiet canvas title, a start invitation and the instruction 'Gather five paper cranes'. Show a hand-drawn crane and live 0/5 counter. Present arrow and Space hints for keyboard or illustrated left, right and jump touch targets near the lower corners. End with a still completion inscription and replay action. Support click, tap, key and window.__umbral.start(). Expose live started, playerX, playerY, layers, goalTotal, goalCollected and consoleErrors values from load.", "check": "Reject oversized panels, illegible symbols, overlapping touch controls, persistent irrelevant input hints or an objective that requires external explanation. Confirm clean load, zero initial progress, five unique pickups, visible completion and working restart.", "criterion": "Legible illustrated controls and localized hints appropriate for the input device."}}}

## Builder inspection (maximum 8 total builder dispatches)
For each supplied checks key replace its value with an object containing status (pass, fixed or open), evidence describing the observation, frame (one of the listed frames), and for fixed items file (changed project path). Open checks force another attempt.
Open each prior frame and reference. Compare craft, controls and recovery. Inspect the overview and trace for the whole journey. Correct observed defects in the product. If references are empty, use the filed spec and quality charter. Write runs/wo-gh-1/builder.inspection.json as one JSON object. Copy source, use frames and references as maps from EACH listed path to a nonblank observation. Include gaps, changes and remaining as arrays of specific strings. Empty arrays are allowed for a clean result. Report any unresolved gaps in remaining. An unresolved gap needs another attempt. Do not edit evidence.
Use unique keys, nonblank strings and at most 65536 bytes. Gaps require changes or remaining items. List changes exactly when files changed. Valid clean skeleton: {"source":"runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/trace.json","frames":{"runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png":"observation","runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-changed.png":"observation"},"references":{"design/reference/umbral.jpg":"observation"},"gaps":[],"changes":[],"remaining":[],"checks":{"1.composition":{"status":"pass","evidence":"observation","frame":"runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png"},"1.geometry":{"status":"pass","evidence":"observation","frame":"runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png"},"1.materials":{"status":"pass","evidence":"observation","frame":"runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png"},"1.lighting":{"status":"pass","evidence":"observation","frame":"runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png"},"1.technique":{"status":"pass","evidence":"observation","frame":"runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png"},"component/atmosphere":{"status":"pass","evidence":"observation","frame":"runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png"},"component/figure":{"status":"pass","evidence":"observation","frame":"runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png"},"component/forest":{"status":"pass","evidence":"observation","frame":"runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png"},"component/ground":{"status":"pass","evidence":"observation","frame":"runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png"},"component/interface":{"status":"pass","evidence":"observation","frame":"runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png"}}}
Inspection inputs: {"source": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/trace.json", "frames": ["runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-changed.png"], "references": ["design/reference/umbral.jpg"], "checks": {"1.composition": {"source": "design/reference/umbral.jpg", "component": "atmosphere", "check": "Reject if the opening reads as an evenly filled forest, the figure dominates the frame, or the white approach loses its uninterrupted negative space."}, "1.geometry": {"source": "design/reference/umbral.jpg", "component": "forest", "check": "Reject smooth uninterrupted poles, regular picket spacing, identical clumps, or a canopy without individually readable bamboo leaves at its margins."}, "1.materials": {"source": "design/reference/umbral.jpg", "component": "atmosphere", "check": "Reject visible hue, sterile flat white, mechanically smooth ink boundaries, conspicuous repeating texture or grain that obscures the figure."}, "1.lighting": {"source": "design/reference/umbral.jpg", "component": "atmosphere", "check": "Reject uniformly black forest interiors, opaque fog hiding landings, or depth planes indistinguishable when movement stops."}, "1.technique": {"source": "design/reference/umbral.jpg", "component": "forest", "check": "Reject crisp vector outlines throughout, uniformly blurred vegetation, visible tile seams, or texture that crawls when the camera moves."}, "component/atmosphere": {"component": "atmosphere", "check": "Reject if three distinct depth rates cannot be seen during travel, if the threshold feels like a flat lateral scroll, or if foreground ink continually hides the player.", "criterion": "Ink wash and fog separate foreground, middle distance and background."}, "component/figure": {"component": "figure", "check": "Reject a featureless dot, rigid sliding stance, merging limbs, floating feet or an unreadable silhouette against the forest. Verify sustained rightward travel exceeds 40 world units in 2.5 seconds and a jump exceeds 10 vertical units before returning.", "criterion": "Readable pose, limbs and clothing silhouette at game scale."}, "component/forest": {"component": "forest", "check": "Reject generic tree trunks, bare rods, evenly repeated node bands, isolated decorative leaf tufts replacing canopy mass, or an opening forest too sparse to feel imposing.", "criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes."}, "component/ground": {"component": "ground", "check": "Reject invisible collision surfaces, ambiguous landing edges, unreachable cranes, mandatory jumps during the initial movement check, or a jump that fails to settle on its starting footing.", "criterion": "Visible contact with traversable terrain and readable landing edges."}, "component/interface": {"component": "interface", "check": "Reject oversized panels, illegible symbols, overlapping touch controls, persistent irrelevant input hints or an objective that requires external explanation. Confirm clean load, zero initial progress, five unique pickups, visible completion and working restart.", "criterion": "Legible illustrated controls and localized hints appropriate for the input device."}}}
Previous overview: runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/overview.png
Comparison sheets: ["runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/anchor-0-390x844-changed.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/before-390x844-changed.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/anchor-0-1280x800-changed.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/before-1280x800-changed.png"]
Inspect largest brightness deviations (cells 1-9, row-major, render minus reference) and edge density. Explain intentional differences. These measurements are advisory. [{"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png", "anchor": "design/reference/umbral.jpg", "grid_cell": 3, "brightness_delta": -15, "edge_density_delta": -0.0212, "contrast_delta": 0.2}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-changed.png", "anchor": "design/reference/umbral.jpg", "grid_cell": 1, "brightness_delta": 7, "edge_density_delta": 0.0395, "contrast_delta": -2.2}]
Repair each failed dimension at its component and rerender. Required fixes: [{"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "dimension": "palette and contrast", "score": 6, "target": 8, "facet": "lighting", "feedback": "Elegant negative space and right-hand bamboo framing, but the blank sky and small title leave the opening less atmospheric than the anchor.", "fixes": [{"component": "atmosphere", "check": "Reject uniformly black forest interiors, opaque fog hiding landings, or depth planes indistinguishable when movement stops.", "implementation": "Use progressively darker washes from distant bamboo to foreground ink. Fade culm bases into irregular low fog and retain pale openings behind the playable route. Concentrate the opening's darkest values on the right."}], "frames": ["runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-failure.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-recovery.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-complete.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-entry.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-changed.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-failure.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-recovery.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-complete.png"]}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "dimension": "texture", "score": 7, "target": 8, "facet": "materials", "feedback": "Elegant negative space and right-hand bamboo framing, but the blank sky and small title leave the opening less atmospheric than the anchor.", "fixes": [{"component": "atmosphere", "check": "Reject visible hue, sterile flat white, mechanically smooth ink boundaries, conspicuous repeating texture or grain that obscures the figure.", "implementation": "Convert reference values to neutral greys. Generate seeded paper fibres, fine grain, pigment pooling and translucent dry-brush gaps using equal RGB channels. Composite grain across the entire canvas."}], "frames": ["runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-failure.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-recovery.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-complete.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-entry.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-changed.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-failure.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-recovery.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-complete.png"]}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "dimension": "detail", "score": 6, "target": 8, "facet": "geometry", "feedback": "Elegant negative space and right-hand bamboo framing, but the blank sky and small title leave the opening less atmospheric than the anchor.", "fixes": [{"component": "forest", "check": "Reject smooth uninterrupted poles, regular picket spacing, identical clumps, or a canopy without individually readable bamboo leaves at its margins.", "implementation": "Construct leaning clumps of segmented, tapered culms with irregular internodes, projecting node rings, angled twigs and pointed leaf sprays. Overlap clumps at different scales and densities."}], "frames": ["runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-failure.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-recovery.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-complete.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-entry.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-changed.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-failure.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-recovery.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-complete.png"]}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "dimension": "lighting", "score": 6, "target": 8, "facet": "lighting", "feedback": "Elegant negative space and right-hand bamboo framing, but the blank sky and small title leave the opening less atmospheric than the anchor.", "fixes": [{"component": "atmosphere", "check": "Reject uniformly black forest interiors, opaque fog hiding landings, or depth planes indistinguishable when movement stops.", "implementation": "Use progressively darker washes from distant bamboo to foreground ink. Fade culm bases into irregular low fog and retain pale openings behind the playable route. Concentrate the opening's darkest values on the right."}], "frames": ["runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-failure.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-recovery.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-complete.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-entry.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-changed.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-failure.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-recovery.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-complete.png"]}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "dimension": "visual consistency", "score": 7, "target": 8, "facet": "technique", "feedback": "Elegant negative space and right-hand bamboo framing, but the blank sky and small title leave the opening less atmospheric than the anchor.", "fixes": [{"component": "forest", "check": "Reject crisp vector outlines throughout, uniformly blurred vegetation, visible tile seams, or texture that crawls when the camera moves.", "implementation": "Cache seeded canvas ink passes combining jittered contours, translucent offset washes, tapered broken strokes and sparse sharp node accents. Render overlapping depth tiles with bleed margins."}], "frames": ["runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-entry.png"]}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "dimension": "component/atmosphere", "score": 6, "target": 8, "fixes": [{"component": "atmosphere", "criterion": "Ink wash and fog separate foreground, middle distance and background.", "anchor": "Cool green-black ink, mottled paper, luminous fog, drifting contrasting leaves and softly submerged mountain planes.", "observed": "Elegant negative space and right-hand bamboo framing, but the blank sky and small title leave the opening less atmospheric than the anchor. / Gameplay establishes convincing depth, but neutral grayscale, regular mountain profiles and smooth vertical fading lose the anchor's humid luminosity; entry is especially bare.", "correction": "Introduce restrained blue-green ink, irregular translucent wash layers, broken ridge edges and more varied drifting leaves while preserving entry negative space."}], "frames": ["runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-entry.png"]}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "dimension": "component/figure", "score": 7, "target": 8, "fixes": [{"component": "figure", "criterion": "Readable pose, limbs and clothing silhouette at game scale.", "anchor": "Compact crouched traveler with a trailing scarf, distinct limbs, layered clothing and fine weapon details.", "observed": "Elegant negative space and right-hand bamboo framing, but the blank sky and small title leave the opening less atmospheric than the anchor. / Running, falling and victory poses are distinguishable at both sizes, but the dense angular black silhouette obscures clothing and limb separation.", "correction": "Preserve pose changes and add narrow negative spaces between limbs, selective fabric highlights, finer scarf strokes and clearer foot placement."}], "frames": ["runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-failure.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-recovery.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-complete.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-entry.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-changed.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-failure.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-recovery.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-complete.png"]}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "dimension": "component/forest", "score": 7, "target": 8, "fixes": [{"component": "forest", "criterion": "Segmented bamboo, varied clumps and a canopy with distinct depth planes.", "anchor": "Slender segmented bamboo in irregular clumps, finely broken foliage and multiple receding canopy layers.", "observed": "Elegant negative space and right-hand bamboo framing, but the blank sky and small title leave the opening less atmospheric than the anchor. / Segmented trunks and dense overhead leaves successfully frame gameplay, though repeated thick collars, straight strokes and angular leaf clusters look procedural.", "correction": "Vary stalk taper, joint thickness, clump spacing and opacity; soften distant leaves and retain crisp irregular foreground sprays."}], "frames": ["runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-entry.png"]}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "dimension": "component/ground", "score": 7, "target": 8, "fixes": [{"component": "ground", "criterion": "Visible contact with traversable terrain and readable landing edges.", "anchor": "Weathered perspective planks with grain, splintered edges, dark supports, watery reflections and grounded feet.", "observed": "Elegant negative space and right-hand bamboo framing, but the blank sky and small title leave the opening less atmospheric than the anchor. / Platform gaps and landing edges remain readable through failure and recovery, but uniform gray boards, heavy outlines and repeated support reflections simplify the material.", "correction": "Preserve collision clarity while adding irregular plank widths, subtle grain, broken ink edges, contact shadows and progressively dispersed ripples."}], "frames": ["runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-failure.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-complete.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-entry.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-changed.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-failure.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-complete.png"]}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "dimension": "component/interface", "score": 6, "target": 8, "fixes": [{"component": "interface", "criterion": "Legible illustrated controls and localized hints appropriate for the input device.", "anchor": "Fine illustrated crane counter, complementary top-row icons, localized hint and four large outlined touch controls with custom symbols.", "observed": "Strong layered canopy and mountain silhouettes; oversized bamboo joints, flat decking and generic touch arrows weaken the ink illustration. / Phase-specific messages and keyboard versus touch hints are appropriate, but mobile glyphs are undersized and generic, utility icons are absent, and English replaces the anchor's Spanish.", "correction": "Use larger custom line icons, restore relevant utility controls, localize hints and action labels, and soften the retry glow while retaining device-specific instructions and clear phase transitions."}], "frames": ["runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-entry.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-changed.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-failure.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-recovery.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-complete.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-changed.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-failure.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-recovery.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-complete.png"]}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-recovery.png", "dimension": "responsive layout", "score": 8, "target": 9, "facet": "geometry", "feedback": "Clear recovery position, nearby landing edge and visible crane communicate the next move; sparse controls lack the anchor's illustrated finish.", "fixes": [{"component": "forest", "check": "Reject smooth uninterrupted poles, regular picket spacing, identical clumps, or a canopy without individually readable bamboo leaves at its margins.", "implementation": "Construct leaning clumps of segmented, tapered culms with irregular internodes, projecting node rings, angled twigs and pointed leaf sprays. Overlap clumps at different scales and densities."}], "frames": ["runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-recovery.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-complete.png", "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/1280x800-complete.png"]}, {"frame": "runs/wo-gh-1/journey-286e4cc3e41f43febe691b29c53a7840/390x844-complete.png", "dimension": "composition and hierarchy", "score": 8, "target": 9, "facet": "composition", "feedback": "Five outlined cranes form a satisfying arc above the raised-arm figure, but their uniform geometry and central glow feel mechanically rendered.", "fixes": [{"component": "atmosphere", "check": "Reject if the opening reads as an evenly filled forest, the figure dominates the frame, or the white approach loses its uninterrupted negative space.", "implementation": "Translate the thumbnail's vertical contrast into an opening with the figure at 23% width, footing at 77% height and a towering bamboo wall beginning near 58% width. Preserve open paper to the left. Extend the canopy overhead as play enters the forest."}]}]
Previous unresolved gaps: ["Run the project checks and measure the applied index.html UTF-8 size against 12000 bytes.", "Exercise focused Left, Right and Jump using both Enter and Space, including release and window blur, then replay normal keyboard and multitouch journeys.", "Rerender all five phases at both viewport sizes and inspect the changed canopy, splash, focus feedback and retained HUD.", "Inspect the raw trace and four comparison sheets; only the supplied overview, reference, two movement captures and controller summaries were available.", "Verify assistive-technology announcements, replay and hybrid input switching in a browser."]

Keep a visible current / total HUD in every post-entry state: {"current": "goalCollected", "source": "__umbral", "total": "goalTotal", "visible": "#objective-count"}
The runner will replay the filed journey. Preserve the test-writer files and expose visible states.

## Consumption discipline

Read the spec and the relevant upstream artifacts first. Search before opening files; read only the relevant ranges. Bound command output and summarize long test logs with failures and a path to the full log. Run focused checks while editing and the required project checks at handoff. Reuse valid upstream work. Keep the final handoff concise, with changed files, evidence and unresolved issues. Preserve the required output contract.

## Operating envelope (plan within these limits)
builder attempts for this order: 8 total, shared between the first pass and any loopback correction. first pass: 4 attempts, with 4 reserved for corrections the checks or the panel request. loopbacks: at most 2. agent calls: at most 32. run tokens: at most 2000000. packet budget: 48000 tokens per packet. runtime turns: at most 100.
Size the work to this envelope from the first attempt. The runner holds the reserve for the correction round the review panel is expected to request.


## Project design

### Design tokens

```json
{
  "color": {
    "ink": "#111111",
    "wash": "#777777",
    "mist": "#dddddd",
    "paper": "#ffffff"
  }
}
```

### Quality bars

- Keep the lone figure tiny against an expanse of paper. The bamboo wall must dwarf it while the silhouette and landing edges remain readable.
- Separate at least three parallax planes with ink density and fog. Preserve broken brush edges, segmented culms, irregular leaves and paper grain in motion.
- Use only neutral greys, including controls and text. Keep progress legible through play, failure and recovery without covering the landing area.
- Compare the opening, movement, fall, recovery and completion on phone and desktop against the anchor. Keyboard and touch must both support the complete journey.


## Craft skills

Curated craft guidance resolved for this station and this work order. Order of authority: the work order and its spec, then the project design system and decisions, then promoted practices, then these skills. Where a skill conflicts with any of those, the skill yields. Apply what fits the work in front of you; a skill is a bar to meet, not a checklist to recite.

### Skill: architecture-fundamentals

Good architecture is the cheapest structure that makes the next change easy. Judge every structural choice by what it costs the next person who has to read or change it.

**Start from what exists**
- Read the project brain (brain/project.md, brain/decisions/) and the neighbouring code before you propose anything. Follow the existing structure and naming unless you can name the concrete problem that breaking it solves.
- A decision record that is already accepted is a constraint. If the work needs to break one, say so and record a new decision; do not quietly work around it.

**Boundaries**
- Give each module one reason to exist and a small interface that hides how it works. A module is deep when a lot of behaviour sits behind few entry points.
- Dependencies point one way: domain logic knows nothing about delivery (HTTP, CLI, UI) or storage; the edges depend on the core, never the reverse.
- Keep input and output at the edges. Parse and validate once at the boundary, then pass typed, trusted data inward. Pure functions in the middle are the ones you can test without a harness.
- One source of truth for every fact: a constant, a schema, a config value. A second copy is a future bug.

**Size the design to the problem**
- Choose the smallest stack and the fewest moving parts that ship the stated scope. Name what version one deliberately leaves out.
- Do not build for a requirement nobody has stated. No plugin system for one plugin, no abstraction with one implementation, no config flag for a value that never changes.
- Prefer boring, well documented technology already used in the project over a new dependency. Every new dependency needs a reason that a standard library or existing module cannot meet.

**State, failure and operation**
- Say where every piece of state lives, who owns it and how long it lives. Shared mutable state is the first place to look for a defect.
- Fail closed and loudly: an unknown input, a missing file or a malformed record is an error with a named reason, never a silent default.
- Make behaviour deterministic where it can be. Anything that can be decided by plain code should not be left to a model or to timing.
- Configuration comes from the environment or a config file, secrets never from the tree.

**Record the decision**
- When you make a choice that a reasonable engineer could have made differently, write down the context, the decision and the consequence in a few lines, where the project keeps decisions.
- State the trade off honestly: what this choice makes harder.

**Before you hand off, check**
- Can you describe each new module in one sentence without the word "and"?
- Does any new code reach across a boundary it should not?
- Is there a simpler structure that satisfies the same spec scenarios? If yes, use it.

### Skill: environment-art

Pick a foreground subject, a repeated midground form and a distant depth cue. For each, name scale relative to the avatar, overlap order, silhouette, edge treatment and a distinguishing construction detail. Describe negative space in thirds of the image.
Build the repeated form from its actual structure. For bamboo, vary tapered internode length, node rings, branch joints and leaf clusters. Seed variation once. Separate world coordinates from camera offsets and keep landmarks stable across retries.
Compare entry and mid-level frames at the same scale. Check that the avatar, landing edge and recovery cue survive fog and occlusion at phone size. If a layer is weak, isolate its geometry or lighting before changing the entire palette.

### Skill: game-design-feel

A game is judged in the hands, not in the code. It must be reachable, readable and responsive before anything else matters. Judge it against the genre the project declares, never against standards imported from another genre.

**Core loop first**
- State the loop in one sentence: what the player does, what resists them, what they get. Build that loop until it is fun with placeholder art before adding content.
- Teach through play: the first screen of the first level introduces one verb in a safe space, then tests it, then combines it. No wall of instructions.
- Difficulty rises in steps with rests between them. A new mechanic arrives alone before it is mixed with others.

**Controls and game feel**
- Input responds on the same frame. Movement has a tuned curve: short acceleration, quick stop, a top speed that suits the level scale.
- For jumping games: variable jump height on release, coyote time (about 80 to 120 ms after leaving a ledge), jump buffering (about 100 ms before landing), faster fall than rise, and a forgiving hitbox slightly smaller than the sprite for hazards and slightly larger for pickups.
- Tune numbers against the level geometry: jump apex and distance must clear every required gap and platform with margin. Prove reachability with the real movement code, not by eye.
- The camera leads the player in the direction of travel, smooths without lagging, and never hides what is about to hurt them.

**Readability**
- The player character, hazards, pickups and solid ground are distinguishable at a glance by silhouette, value contrast and motion. Background art sits lower in contrast and saturation than the play layer.
- Sprites are big enough to read on a phone. The playfield fills the screen; no postage stamp game in a sea of empty page.
- Every state the player needs is visible: health, score, objective, what is interactive. Text is legible at the smallest supported viewport.
- Art is coherent across stages: same character proportions, palette logic, line weight and light direction. Use the committed asset pack; do not mix styles.

**Feedback (juice) in service of clarity**
- Every player action and every consequence gets a response in at least two channels: animation, sound, particles, a short screen shake or hit pause, a number or flash.
- Squash and stretch on jump and land, anticipation before big moves, a clear hurt and death read, a rewarding pickup and goal moment.
- Depth is shown, not claimed: parallax layers move at visibly different rates.
- Sound matters: distinct, short effects for jump, land, hit, pickup, win and lose, plus music that can be muted. Audio starts only after a user gesture.

**Fairness**
- The player can always see a threat in time to react. No blind jumps, no hits from off screen, no death without a visible cause.
- Failure is cheap: fast restart, sensible checkpoints, no long unskippable sequences.
- Every level is completable. Every platform and the goal are reachable with the shipped movement values.

**Platform basics**
- Keyboard, touch and (where relevant) gamepad all work. Touch controls are at least 44 px, placed for thumbs, and never select text, scroll the page or trigger browser gestures during play.
- Pause exists on every input method, survives the tab being hidden and restored, and stops time and audio.
- Title, play, pause, win and lose screens all exist and all lead somewhere.

**Before you hand off, check**
- Play it start to finish on the final tree, on a desktop and at a phone viewport. Note anything that felt unfair, unclear or sluggish and fix or report it.
- Capture real gameplay frames as evidence; a title screen alone proves nothing about play.

### Skill: game-engineering

**The loop**
- Drive the game with `requestAnimationFrame` and a fixed simulation timestep (for example 1/60 s) using an accumulator. Step the simulation zero or more times per frame, then render, interpolating if needed.
- Clamp the frame delta (for example to 100 ms) so a background tab or a slow frame cannot produce a giant step that tunnels the player through the floor.
- Physics must give the same result at 30, 60 and 144 Hz. Never scale gameplay by raw frame count.

**Separate simulation from presentation**
- Keep game logic (movement, collision, rules, level data) in pure modules with no DOM, canvas or audio calls. Rendering and sound read state and never write it.
- This is what makes the game testable: tests step the simulation headless with scripted input and assert positions, collisions and outcomes.
- One source of truth for tunables (gravity, speeds, jump velocity, sizes) in a single constants module that both the game and the tests import.

**State**
- Use an explicit state machine for the game (title, playing, paused, won, lost) and for entities with modes (idle, run, jump, fall, hurt). Transitions are named and happen in one place.
- Reset is total: restarting a level rebuilds state from level data, with no leftovers from the previous attempt.
- Level data is data: declarative arrays or JSON, validated on load, not code scattered through the update function.

**Collision and movement**
- Resolve movement axis by axis against solids (move on x, resolve, move on y, resolve). Use swept or stepped checks for fast objects so nothing tunnels.
- Keep hitboxes explicit and separate from sprite size. Derive grounded state from collision, not from position guesses.
- Prove traversal in tests: with the real movement constants, compute jump apex and range and assert every required platform and the goal are reachable with margin.

**Input**
- Sample input into an action map (left, right, jump, pause) once per frame; game logic reads actions, not key codes. Track pressed, held and released so buffering and variable jump work.
- Support keyboard and touch from the same action map; add gamepad when the genre expects it. Call `preventDefault` on game keys and touches inside the playfield.
- On the playfield and controls set `touch-action: none`, `user-select: none` and suppress the context menu and tap highlight. Leave scrolling alone on menus and overlays that need it.
- Handle `visibilitychange` and `blur`: pause the simulation and audio, clear held keys, and resume only on an explicit action.

**Rendering and assets**
- Size the canvas to the display with `devicePixelRatio` handled, keep the design aspect ratio, and scale to fill the viewport. Pixel art uses integer scaling and `image-rendering: pixelated` with smoothing off.
- Preload every image and sound before play starts and show progress. A missing asset fails loudly with its path, never as an invisible sprite.
- Draw back to front in layers; cull what is off screen. Avoid allocations in the hot loop: reuse objects and pool particles.
- Create or resume the audio context on the first user gesture. Provide mute. Cap simultaneous sounds.

**Performance budget**
- Hold 60 fps on a mid range phone. Measure frame time; keep update plus render under about 12 ms.
- Batch draws from sprite sheets, prerender static layers to offscreen canvases, and keep particle counts bounded.

**Verify before handoff**
- Run the headless simulation tests and the project checks on the final tree.
- Play in a real browser at desktop and phone viewports, with touch emulation, and check the console is clean.
- Hide and restore the tab mid play: the game must still be paused, with time and audio stopped.

### Skill: image-to-code

This skill applies when the work order supplies the visual target as images: owner reference photographs, screenshots, mockups, or an approved generated image pack (in this factory, art generated first and approved before the line integrates it). The reference is the visual contract. interface-design still governs where the reference is silent; the spec governs what is built.

**Analyze before coding**
- Treat each reference as a specification, not a mood. Extract, in writing, before any code: the readable text exactly as shown (headlines, labels, button text); the typography (families or their character, size and weight relationships, line counts, alignment); the spacing logic (gaps between headline, text and actions, card padding, gutters, section cadence); the colors (background, panels, accent, text hierarchy, borders, image treatment); the components (button shapes and hierarchy, cards, dividers, radius, shadows); the layout structure and section order.
- Work section by section from large, readable references. If a detail is too small or unclear to extract, say so and resolve it from a closer reference or a fresh generated detail image. Never guess a label, a number or a color the reference does not show.

**Implement without drift**
- Build the extracted system, not a reinterpretation: preserve layout logic, spacing rhythm, section order, typography mood and component family. Do not simplify distinctive sections into generic rows, compress generous spacing into dense layout, or replace strong type with a plain hierarchy.
- One extracted system across the whole page: no per-section palettes and no second design language halfway down.
- Resolve missing details in this order: the visible design language, the layout and spacing logic, the component family, the mood; only then the most implementation-friendly faithful choice. Record each resolution the reference forced you to invent.

**Verify against the reference**
- Render the build and place captures beside the reference at the same widths. Compare text, type scale, spacing, color and components section by section; name every gap plainly in the report and fix what the order's budget allows, largest gap first.
- The goal is faithful translation into real, working frontend: not a pixel-perfect trace, and never the reference image pasted in as the page. Do not lift the reference's photographs, logos or copy into the product unless the work order supplies them as the project's own material.

Adaptation note: upstream (image-to-code, in Leonxlnx/imagegen-skills) is written for an agent that generates the design images itself inside Codex. In this factory the images arrive with the work order or from the approved pack, so this entry carries its analysis, extraction and anti-drift discipline and drops the generation-side rules. The verbatim upstream text is vendored under third_party/image-to-code/.

### Skill: implementation-craft

The build is finished when the spec scenarios pass on the final tree, the project checks are green, and a reviewer can follow the change without you in the room. Passing the new tests is the floor, not the goal.

**Before writing**
- Read the spec, the tests, and the code you are about to touch, including its callers. Find how the project already solves similar problems and do it the same way.
- Restate the change to yourself as a short list of scenario by scenario steps. If a scenario cannot be met from the inputs, stop and say which one and why.

**Write the change**
- Make the smallest change that fully satisfies the spec. Do not refactor nearby code, rename things or add features the spec did not ask for; note them as follow ups instead.
- Solve the general case the scenario describes. Never special case the test inputs, hard code an expected value, or detect that a test is running.
- Names say what a thing is or does. Functions do one thing at one level of abstraction. Prefer plain control flow to cleverness.
- Validate input at the boundary and fail with a message that names the offending value and the rule it broke. Do not swallow exceptions or return a quiet default for a real error.
- Handle the unhappy paths the spec lists and the obvious ones it does not: empty input, missing file, bad encoding, repeated call.
- Reuse an existing helper before writing a new one. If you must duplicate logic that has to stay in sync, say so in a comment at both sites.
- Comments explain why, not what. Remove debug output, dead code and leftover scaffolding before you finish.
- Stay inside the write set the work order allows. Protected paths and frozen surfaces are not yours to change.

**Verify before handoff**
- Run the project check command on the final tree and read the output. Fix what fails. Do not hand off a red suite and do not edit a test to turn it green.
- Exercise the change the way a user would: run the command, open the page, call the endpoint. Tests passing and the feature working are two different facts; confirm both.
- For anything visual, look at the rendered result at the sizes the spec names before you call it done, and produce the captures the order asks for.
- Re-read your full diff once as a reviewer would. Look for the unhandled case, the leftover TODO, the file you did not mean to touch.

**Report honestly**
- The builder report states what changed (files and the scenario each change serves), what you verified and how (the exact command and its real summary line), and what is not done or not verified.
- Every number and claim in the report must reproduce against the final tree. If a scenario is unmet or a check fails, say so plainly; a known gap reported is worth more than a clean report that review disproves.

### Skill: interaction-continuity

# Interaction continuity

Apply this to changed journeys in games and interfaces. Follow the instructions for your station. Reuse the existing spec, test, evidence and verdict formats. Skip unrelated paths.

## Spec writer

Start one step before the change and finish at the next meaningful outcome. Identify the normal entry, the visible cue for the next action, success feedback and a recovery path. For an extension, name the existing scene or screen that sets the baseline. For a new product use the filed reference and the preceding state. Specify which controls, settings, visual details and behavior carry over and which differences are intentional.

## Test writer

Exercise the normal entry with supported inputs. Include a first-time attempt with no knowledge of the solution. Wait past any temporary hint, try a plausible wrong action, then recover and finish. Cover pause, resume, failure and retry where applicable. Assert visible state and preservation of progress. Keep a regression for each failure found. Label direct scene launches, state injection and scripted optimal routes as partial coverage.

## Builder

Before review, run the changed journey through the preceding screen or scene. Use only visible instructions on the first pass. Check keyboard and touch separately when supported. Repeat after a delay and a recoverable mistake. Check the result at the narrowest supported viewport. Verify that a changed setting such as visual style, language or input mode still works across the transition.

Compare adjacent states side by side at the same viewport and settings. Inspect composition, scale, typography, motion, control response and feedback against the baseline. Prefer shared rendering and interaction code for shared behavior. Fix discrepancies and replay within budget. Attach paired captures, the input sequence, observed outcome and any untested steps to the run evidence. Keep before and after evidence for corrections.

## Independent review

- Design reviewer: inspect the paired captures against the anchor. Identify unintended changes and cite the specific frames.
- UX reviewer: attempt the journey from its normal entry without consulting the builder’s route. Explain what tells a newcomer how to proceed after a hint fades and how to recover.
- Tests reviewer: verify that the evidence exercises the transition and recovery with supported controls. Separate observed play from simulated state changes.

Request changes for a blocking interaction, unexplained discontinuity or missing evidence needed for your verdict. State the first failed step and expected behavior. A passing script alone cannot establish discoverability. If execution is unavailable, disclose the gap. Return the required station artifact even when blocked.

### Skill: motion-timing

Write a timing table for each essential transition with trigger, onset, point of contact, settle time and first interruptible frame. Use elapsed time and a stable pivot. Preserve velocity and world position through reversals. Anchor planted feet during contact.
Inspect start, midpoint and end frames plus a real-speed replay. Test interrupted motion, low frame rates and pause followed by resume. Check for snapping, sliding and skipped cues. Respect reduced motion by preserving meaning through static emphasis and immediate state changes.

### Skill: security-baseline

Assume every value that crosses a boundary is hostile until validated: request data, file contents, environment values from outside, model output, and anything read back from a place a user or another station could write.

**Input and output**
- Validate on the server side against an allow list of what is expected (type, length, range, format). Reject, do not repair.
- Never build a command, query, path or markup by joining strings with untrusted data. Use parameterized queries, argument lists instead of shell strings, and contextual output encoding.
- File paths from outside are resolved and checked to stay under the intended root. Reject parent references and absolute paths before use.
- Treat text produced by a model as untrusted input when it is parsed, executed or written to a path.
- On the web: encode on output, set a Content Security Policy where the stack allows, never put untrusted data into `innerHTML`, `eval` or inline handlers.

**Secrets**
- No secret, token or key in the tree, in a commit, in logs, in error messages or in a run artifact. Read secrets from the environment or the platform secret store at call time.
- Do not echo environment values or request headers into output. Redact before logging.

**Access**
- Check authorization on every request for the specific resource, on the server. Hiding a control in the interface is not access control.
- Default to deny. Grant the least privilege that works: narrow token scopes, read only where writing is not needed.
- State changing requests need protection against cross site request forgery where cookies authenticate; sessions and tokens expire.

**Dependencies and supply chain**
- Add a dependency only when the standard library or an existing one cannot do the job. Pin versions. Prefer widely used, maintained packages.
- Do not fetch and execute remote code at build or run time. Vendored third party material keeps its license and records its source and version.

**Failure and data**
- Fail closed: an error in a check means the check did not pass. Error responses do not leak stack traces, paths or internals.
- Collect and keep only the personal data the feature needs. Say where it is stored and for how long.
- Use the platform's vetted primitives for hashing, encryption and randomness. Never invent one.

**When reviewing**
- Trace each untrusted input in the change to every place it is used. A finding names the input, the sink and the consequence.
- Check what the change adds to the attack surface: new endpoints, new file writes, new permissions, new dependencies, new outbound calls.
- Missing validation, a secret in the tree, or a broadened permission is a finding even when the tests pass.

## Design knowledge

**Authority**: The project's own design system (design/DESIGN.md, design/tokens.json) is the authority for this project. The knowledge base below is reference material that the design system may draw from. On any conflict, the project's design system wins. A deviation from the knowledge base alone is not a finding; a deviation from the project's design system is.

**Note**: No product type slice matched. General guidelines only.

### Product Type: Undeclared

No specific product type declared. Using general guidelines only.

### UX Guidelines

**Accessibility:**
- Maintain minimum 4.5:1 contrast ratio for normal text, 3:1 for large text (18pt+)
- Touch targets must be at least 44x44px on mobile devices

**Feedback:**
- Loading states should appear after 300ms delay to avoid flashing
- Provide immediate visual feedback for user actions

**Forms:**
- Form fields should have clear labels and validation feedback
- Error messages should explain what went wrong and how to fix it

**Hierarchy:**
- Establish clear visual hierarchy using size, weight, and color
- Important actions should be visually prominent and easy to locate

**Motion:**
- Keep animation durations between 200-400ms for most transitions
- Provide reduced motion alternatives for users with vestibular sensitivity

**Responsive:**
- Test layouts at mobile (320-768px), tablet (768-1024px), and desktop (1024px+) breakpoints
- Avoid horizontal scrolling on standard viewports

**Spacing:**
- Use consistent spacing scale throughout (e.g., 4px, 8px, 16px, 24px, 32px)
- Group related elements together with whitespace separating distinct sections


## Quality Charter

Product type: game

Observable criteria:

- **Stated Standard**: Project must state observable criteria in design system


## Reference Anchors


## Work order

- id: wo-gh-1
- kind: feature
- title: [Umbral] The brief through the full ANVIL line on Astra
- source: github-issue
- description: ## ANVIL work order (execute mode)

Pipeline: sdlc-default. Kind: feature. Surfaces: ui. Mode: execute.
This issue is a controlled comparison: one brief, three production
routes. The brief already produced a complete game in one direct pass
by GPT-6.3 Astra and a hand built proof by the operator. This run is
the third route: the full ANVIL line, same model at every station.
Read brain/project.md in this repository before anything else; it is
part of this presentation.

## Canonical spec

.openspec/specs/umbral/spec.md, SHA-256:
836a837431f873bbc4ef95fe291f2ceb7134e0284f4de8fc998635c8bb834728

The spec is frozen. If any part of it seems wrong, stop and record
the objection in the run report; do not edit the spec.

## The task

One static page, entry index.html at the repository root, no build
step, no runtime dependencies, no network resources at runtime.
Vanilla JavaScript on canvas. The game from the brief:

- A monochrome ink painting come to life: a tiny figure on a vast
  white emptiness before a towering, dense wall of bamboo. Black,
  white and greys only. Paper grain, washed ink edges, no colour.
- The forest is bamboo drawn as bamboo: segmented culms with node
  rings, clumping growth, a leaf canopy mass. Not generic trunks.
- A complete small game: a start state, walking left and right,
  jumping, terrain or platforms inside the forest, one countable
  objective the page communicates, progress visible, a completion
  state. Keyboard and touch.
- Parallax: at least three depth layers at different rates, with
  fog or value shift between them.

## Telemetry and test hooks (the checks read these)

window.__umbral = { started, playerX, playerY, layers, goalTotal,
goalCollected, consoleErrors } with live values, plus
window.__umbral.start() to begin play programmatically (play also
begins by click, tap or key).

The checks gate is wired in anvil.json and runs the checks harness
install and node tools/checks/umbral_check.mjs (spec checks C1 to
C5 plus S6).

## Fairness contract

- Same model as the direct pass: GPT-6.3 Astra at every station
  (this repo's decision 0001). Same caps family as the owner's
  arena experiment: anvil.yaml efficiency (max_run_tokens 2000000,
  max_runtime_turns 100, station budgets as configured). Cost is
  reported in dollars first, from the gateway logs.
- The brief stays at brief level on purpose. Elaborating it is the
  line's work, exactly as it was the direct pass's work. Do not ask
  the owner to elaborate it mid-run.
- No manual rescue. If the run fails the checks gate or the panel,
  it is recorded as failed, with loopbacks and cost.
- The run stops at the human gate on its branch. Nothing merges to
  main and nothing publishes.

## Write set

The builder and test-writer may write: index.html and other root
HTML files, src/**, js/**, css/**, assets/**, tests/**. Everything
in anvil.json protected_paths is off limits, including the spec,
anvil.yaml, anvil.json, the runtime wrappers, tools/checks/,
package.json, package-lock.json and skills/.

## Builder report required literals

The builder report must contain this literal, truthfully earned:
window.__umbral

Deliberate filing choice, recorded by the operator: this order does
not repeat the arena experiment's spec SHA-256 report literal. That
requirement is a known harness defect under a separate owner
decision; tonight's question is what the line builds, not whether
its report carries a hash.

## This run's variable

The factory ceremony itself. Model, brief and caps are held as
constant as the routes allow; what differs from the direct pass is
everything the line wraps around the model: spec, stations, checks,
panel, gates.

- risk_hints: 
- status: new

## Upstream steps

- intake: executed
- spec-writer: executed
- test-writer: executed
- builder: executed
- builder: executed
- builder: executed
- builder: executed
- checks-gate: passed
- reviewer-spec: executed
- reviewer-security: routed_out
- reviewer-tests: executed
- reviewer-architecture: routed_out
- reviewer-design: executed
- reviewer-ux: executed
- approver: completed
- approver: loopback
- builder: executed
- builder: executed
- checks-gate: passed
- reviewer-spec: executed
- reviewer-security: routed_out
- reviewer-tests: executed
- reviewer-architecture: routed_out
- reviewer-design: executed
- reviewer-ux: executed
- approver: completed
- approver: loopback
- builder: executed

## Run context

Read the upstream work before you start; it is the input your station builds on.
The checks gate runs the project checks listed here; run them yourself before you hand off.

- Spec for this order: .openspec/specs/umbral/spec.md
- Output of intake: runs/wo-gh-1/intake.output.md
- Output of spec-writer: runs/wo-gh-1/spec-writer.output.md
- Output of test-writer: runs/wo-gh-1/test-writer.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of reviewer-spec: runs/wo-gh-1/reviewer-spec.output.md
- Output of reviewer-tests: runs/wo-gh-1/reviewer-tests.output.md
- Output of reviewer-design: runs/wo-gh-1/reviewer-design.output.md
- Output of reviewer-ux: runs/wo-gh-1/reviewer-ux.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Output of reviewer-spec: runs/wo-gh-1/reviewer-spec.output.md
- Output of reviewer-tests: runs/wo-gh-1/reviewer-tests.output.md
- Output of reviewer-design: runs/wo-gh-1/reviewer-design.output.md
- Output of reviewer-ux: runs/wo-gh-1/reviewer-ux.output.md
- Output of builder: runs/wo-gh-1/builder.output.md
- Project check: `npm --prefix tools/checks ci`
- Project check: `node tools/checks/umbral_check.mjs`

## Loopback feedback (attempt 3 of 3)

The previous attempt was sent back by approver to builder. Resolve every finding below. Keep what already passed; do not start over.

Reason: R1–R2: index.html is self-contained and uses vanilla canvas rendering, segmented bamboo, node rings, clustered foliage, ink washes and full-frame paper grain.; R3: Source implements keyboard and touch movement, jumping, traversable platforms, five collectible cranes, visible progress, checkpoint recovery, completion and replay.; R4–R5: Four independently moving layers use distinct rates and opacity treatments. The required live telemetry fields and programmatic start function are present.; R6, S1–S6: Controller checks passed with zero errors, zero coloured samples among 1,730, 403.104 units of movement, 86.2 units of jump deviation, four layers and initial 0/5 progress.; Keyboard and input-mode loopbacks are resolved in source: Tab no longer starts play, gameplay keys select keyboard hints, and touch interaction restores touch controls.; Accessibility loopbacks are addressed through 44px minimum button dimensions, status regions, deliberate focus transfers, enabled viewport scaling and

- R1–R2: index.html is self-contained and uses vanilla canvas rendering, segmented bamboo, node rings, clustered foliage, ink washes and full-frame paper grain.
- R3: Source implements keyboard and touch movement, jumping, traversable platforms, five collectible cranes, visible progress, checkpoint recovery, completion and replay.
- R4–R5: Four independently moving layers use distinct rates and opacity treatments. The required live telemetry fields and programmatic start function are present.
- R6, S1–S6: Controller checks passed with zero errors, zero coloured samples among 1,730, 403.104 units of movement, 86.2 units of jump deviation, four layers and initial 0/5 progress.
- Keyboard and input-mode loopbacks are resolved in source: Tab no longer starts play, gameplay keys select keyboard hints, and touch interaction restores touch controls.
- Accessibility loopbacks are addressed through 44px minimum button dimensions, status regions, deliberate focus transfers, enabled viewport scaling and gesture suppression limited to gameplay buttons.
- R7–R9: Supplied evidence shows controller-executed checks and repository-local implementation. Final comparative acceptance remains with the owner.
- Review limit: Independent browser and command execution were unavailable. Assessment relies on supplied source and controller evidence; rendered quality and assistive-technology behavior were not independently verified.
- S1–S6 have named tests and executed controller evidence. C1 reported zero console and page errors, C2 found zero coloured samples among 1,730, C3 measured 403.104 units of travel, C4 measured 86.2 units of vertical deviation, C5 reported four layers, and S6 reported initial progress of 0/5.
- The controller exercised normal entry, traversal, failure, recovery and completion through dispatched touch input at 390×844 and pointer and keyboard input at 1280×800. Neither recorded route injected gameplay state.
- Both journeys preserved 1/5 progress through failure and recovery, then reached 5/5. The paired captures corroborate the trace and show the expected recovery and completion feedback.
- The loopback changes are present in source: intentional keyboard activation, input-dependent instructions, minimum 44px action targets, status regions, outcome focus transfer and restricted gesture suppression. The current captures corroborate the enlarged actions and input-specific instructions.
- The pre-builder green gate does not establish red-first testing. Nevertheless, the supplied tests exercise the served page, rendered canvas pixels, actual keyboard events and live telemetry. An empty implementation would fail these assertions.
- The controller reported ALL CHECKS PASS. Independent command and browser execution was unavailable. The gate and replay establish executed scenario coverage, but they do not establish that the separate Playwright suite passed.
- The revised opening, forest traversal, failure, recovery and completion frames meet the project's visual quality bars at both supplied viewport sizes.
- The previous interaction-related findings are addressed in the supplied source through intentional keyboard activation, input-dependent hints, minimum button dimensions, status announcements, focus management and restored browser zoom.
- Review used the supplied implementation, controller replay and rendered comparisons. Independent browser execution, continuous motion playback and assistive-technology testing were unavailable.
- Against the reference, the revised forest preserves the dark overhead canopy, distant mist, tiny foreground silhouette and readable platform gaps. More explicit bamboo segmentation reinforces the project's stated aesthetic.
- The bridge and reflections remain more regular than the reference's broken ink treatment, but irregular undersides, varied supports, water marks and full-frame grain maintain sufficient texture and visual separation.
- The canvas, controls, text and feedback remain neutral greys consistent with the ink, wash, mist and paper palette. Grain, irregular foliage, segmented culms and contrasting node rings remain visible.
- Four independently rendered bamboo planes use distinct movement rates of 0.16, 0.38, 0.72 and 1.12 with graduated opacity and fog, satisfying the documented depth requirement.
- The controller replay confirms touch and keyboard traversal, retained 1/5 progress through failure and recovery, and completion at 5/5. State messages and controls remain separate from the landing area.
- The controller demonstrated entry, movement, failure, recovery with preserved progress, and completion using touch and keyboard. One keyboard accessibility defect remains in the touch-control navigation.
- Review used the supplied source, rendered comparisons, controller checks and interaction trace. Independent browser execution was unavailable. Replay activation, hybrid input switching and assistive-technology announcements were assessed from source rather than independently exercised.
- The journey retains the reference's recognizable movement controls, upper-left progress indicator, distinct figure and readable landing edges. The objective and input-specific instructions remain available during ordinary play rather than disappearing after a timer.
- Failure clearly identifies the fallen figure and offers one recovery action. The restored position, visible next crane and repeated jump instruction support another attempt without losing progress. Completion replaces gameplay controls with an explicit 5/5 outcome and replay action.
- Keyboard activation: the focusable Left, Right and Jump buttons have pointer handlers only. During play, onkeydown intercepts Enter and Space, hides the touch controls and treats Space as a jump regardless of which button has focus. Make each focused button activate its labeled action, or provide an accessible alternative without misleading focusable controls.
- The previous entry and input-mode findings are addressed in source: Tab and modifier keys no longer start play, keyboard input selects keyboard hints independently of viewport width, and touch input restores the touch controls.
- The previous touch-target and zoom findings are addressed. Buttons have a 44px minimum height and width, movement controls measure 58px square, the viewport permits scaling, and gesture suppression is restricted to gameplay buttons.
- The crane counter and caption now use status roles. Failure and completion transfer focus to descriptively linked recovery and replay buttons, while recovery returns focus to the caption. These changes address the previous accessible-status finding.

## Output contract

Write your builder report as a file to runs/wo-gh-1/builder.output.md. The checks gate reads that file back from the run tree before any reviewer runs; your chat reply is never accepted as the report.

The report must contain each of these literals in full, exactly as written (no abbreviation, no ellipsis):

- window.__umbral
