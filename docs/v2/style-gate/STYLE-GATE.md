# Style gate A/B — 2026-11-22

Status: **evidence for the owner's decision (D-2).** Not a lock until approved.

Source: `spikes/style-gate/` (Godot 4.7.2, Forward+, one file `main.gd`; sprite authored in `art/hero.px.js` with pxl). Run it yourself: `Godot_v4.7.2-stable_win64.exe --path spikes/style-gate` (keys 1 / 2 switch A / B), or add `-- --capture --out=<dir>` to regenerate every image and `perf.json`.

## Setup (identical for both)

Original low-poly river meadow (not a reference layout): river on a diagonal, arched plank bridge, timber house, camp with tent and fire light, standing-stone shrine with a glowing crystal, tree and rock clusters, 1 800 grass tufts, reeds, flowers. Camera yaw 45°, pitch ~50°, FOV 38°. One warm sun with soft shadows, SSAO, mild glow, fog, near/far depth blur on the wide shot. Same position, same 1.6 m height, same blob shadow.

| | Option A: pixel billboard | Option B: stylized 3D chibi |
|---|---|---|
| Gameplay zoom | [a_wide](a_wide.png) | [b_wide](b_wide.png) |
| Close | [a_close](a_close.png) | [b_close](b_close.png) |
| 4 facings | [a_facings](a_facings.png) | [b_facings](b_facings.png) |
| Asset | 22×34 px sprite + 4-frame walk ([preview](a_sprite_preview.png)); 2 drawn views, 2 mirrored | 20 primitives, no skinning; placeholder quality |

## Findings

| Criterion | A. Pixel billboard | B. 3D chibi |
|---|---|---|
| Readability at gameplay zoom | Smaller and flatter; the 1 px outline helps, but it reads as a sticker on a 3D board | Big head and hood silhouette read immediately; volume matches the world |
| Lighting cohesion | **Mismatch.** Light is baked into the pixels (lit right side). Mirrored facings are lit from the wrong side (`a_facings`, 2nd figure). The sun's shading on the card is uniform | Correct from every angle, for free |
| Grounding | Casts a real shadow (a slanted card shadow) + blob; feet sit well | Real shadow + blob; feet sit well |
| Facing | 4 diagonals need 2 drawn views + mirrors; 8 directions need 5 drawn views per animation | Any angle, smooth turning |
| Fit with the low-poly world | Two languages side by side (pixel grid vs faceted polygons). Ash of Light makes this work with a lower camera and a pixel-textured world; at this steep camera the card's flatness shows | Same language as the world |
| Cost per new character | ~5 views × (idle 4 + walk 6) frames, authorable as code with pxl. Cheap and fully in our pipeline | A model. **Key finding:** a rigid-part chibi like this one needs no skinning; walk can be code-driven limb swing. Production quality still needs real modeling (Blender MCP available) |
| Frame time (RTX 4060 Laptop, 1280×720, vsync off) | 1.25–1.64 ms | 1.24–1.47 ms |
| Draw calls / primitives | ~500 / ~0.31 M | ~560–790 / ~0.37–0.62 M |

Performance does not separate the options on PC; both are far under the 16.7 ms budget. Draw calls are high for so small a scene because every prop is its own node; production must instance/merge (an M2 task). Mobile numbers do not exist yet (D7).

## Recommendation

**B: stylized 3D chibi, built as rigid low-poly parts first.** This reverses my earlier provisional lean (A) because the images show A's two real problems at a WitchSpring-style steep camera: baked light that breaks when mirrored, and a flat card in a polygon world. B matches the world for free and is closer to the references you supplied (`ref/WS`).

Keep pixel art where it shines: UI icons, fairy portraits, VFX sprites, Codex art. That reuses the pxl pipeline without fighting the 3D lighting.

Choose A instead if you want the Ash of Light identity specifically. Then the world should move toward it too: lower camera (~35°), pixel-textured terrain, light baked per direction, and 5 drawn views per animation.

## Not verified / caveats

- B is a placeholder made of primitives; its art quality is not representative. The comparison is about integration, scale, light and readability.
- No walk clip yet: movement is M1. No occlusion test behind trees or the roof (M2).
- Colour grade is unpolished (pastel, slightly over-bright). It affects both options equally.
- One GPU only; no Android device measured.
