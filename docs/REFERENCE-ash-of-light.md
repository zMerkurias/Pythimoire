# Reference study: Ash of Light

Frame-by-frame study (2026-11-21) of four demo clips of *Ash of Light*, an indie PC action RPG built with AI-assisted code and art. Clips live in `ref/AOL/` (git-ignored): first look (Meadow Road, King Jelly), boss fight (Silkmother, Silk Caves), weapon/VFX test grid, mount and village (Millbrook Mere). Study only; no assets are reused.

**Takeaway:** its quality comes from lighting, post-processing and feedback effects, not from asset volume. That is the part a solo, AI-assisted project can copy.

## 1. What the frames show

### Art style
- **2D pixel characters in a simple 3D world.** Hero sprite ~40–48 px tall, standing upright in a world of grass cards, path tiles and water. Fixed steep camera.
- **The look is lighting:** tilt-shift blur at top and bottom (miniature effect), bloom on lanterns and waystones, warm sun, soft shadows cast by sprites, floating motes, vignette.
- **One colour grade per zone.** Meadow Road warm gold; Silk Caves dark teal. Same kit, different place.
- **Flaw to avoid:** King Jelly uses much bigger pixels than the hero (typical of AI sprites). Lock one pixel density for everything.

### Animation (cheapest trick)
- In a sword swing the body sprite barely changes (~4 frames). The weapon is a separate sprite rotated by code; a teal smear arc carries the motion.
- The 8-weapon grid (sword, spear, mace, bow, scythe, whip, shuriken, dagger) reuses one body; only weapon sprite + effect differ.
- Cost model: **one character sheet + effects**, not one animation set per action.

### Boss feedback
- **Telegraph:** red outline / red tint, wind-up stretch, orange ground danger zone before the hit.
- **Health bar with chip damage:** a pale strip trails behind the red bar.
- **Phase pips:** diamonds under the bar.
- **Weak tag** next to the boss name, with a weapon icon.
- **Shield bar** (silk) above HP that only one weapon breaks; the hero says so in a one-line bark.
- **Hit feedback:** white flash, spark burst, stun stars, pixel break-up on death.
- **Companion:** ally fights beside the hero; when downed it says "Give me a moment…", later "I'm back."

### World and structure
- Checkpoint shrine: "Checkpoint reached. Potion refilled."
- Glowing rune-circle waystone.
- Short speech bubbles in the world instead of dialogue boxes.
- Zone name top right (Cinzel).
- Loot reveal: blurred background, centred icon, one line on where to equip.
- Rideable bird mount.

### Sourcing
Credited packs cover only audio (RPG voice pack CC BY 4.0, free SFX packs, Pixabay fanfare), one VFX pack (Stylized Status FX, CC0) and fonts (Cinzel, Marcellus, Alegreya, Inter, OFL). The rest is AI-assisted.

## 2. Mapping to Pythimoire

| AoL element | Pythimoire version | Fit |
|---|---|---|
| Red wind-up, danger zone | The boss telegraph COMBAT already requires: show the next move during the player's turn | Direct |
| Weak tag | Monster = misconception (Bestiary); weakness = the concept that fixes it | Strong |
| Shield broken by one weapon | **Concept shield** only a given question type breaks (e.g. debugging). Forces mixed practice. | Strong |
| Phase pips | Each phase = a concept cluster (loops → conditionals → both) | Strong |
| Companion downed / "I'm back." | Fairy recovery shown on stage: fairy rests, turns left visible | Strong |
| Chip bar, stun stars, hit flash, break-up | Cheap feedback in P4; follows telegraph → burst → aftermath in [PROMPT-spell-effects](PROMPT-spell-effects.md) | Direct |
| Checkpoint shrine | Rest shrine between quest steps ("3 echoes due") | Good |
| Loot reveal | Reward cards, achievement memories | Direct |
| Zone name + colour grade | Each course module is a region; no new tiles needed | Good, cheap |
| Weapon test grid | Dev gallery page: every sprite and effect side by side | Do early |
| Short barks | Fits "readable and calm" | Good |
| Real-time combat, dodge, potions, gamepad prompts, mount | Not Pythimoire 1; Pythimoire 2 or later world map | Skip |

## 3. Mobile / PWA constraints
- Portrait: battle stage top ~45%, question card below.
- Touch targets instead of gamepad prompts; AoL's small Cinzel HUD text is unreadable on a phone.
- Blur, bloom and live shadows cost battery and frame rate on mid-range phones: make them optional, honour reduced motion.
- Write a one-page **sprite spec** before generating art: hero height, single pixel density, palette, light direction.

## 4. Engine direction
A turn-based fight has a fixed camera and fixed stage, so no real 3D world is needed.

| Option | When |
|---|---|
| **Web 2.5D (current stack).** Arena rendered once as a tilted, blurred background plate (Blender or AI), pixel sprites on top with shadow ellipses, canvas particles and glow. | Pythimoire 1. Keeps the vanilla JS PWA, pure combat modules, Capacitor wrapper. |
| **Three.js** in the same app | If a moving camera or real 3D is ever needed. |
| **Godot 4** | Pythimoire 2: real-time combat, walkable world, mounts. Free, open source, strong native mobile builds; web export is heavy with fewer post effects. |
| **Unity** | Most tutorials for this style; closed engine. Pythimoire 2 only, if accepted. |

Art tooling: the `pxl-pixel-art` skill (crsolver/claude-pxl, MIT) is installed for sprites, tiles and sheets as code.

## 5. Proposed additions to the plan
1. **P4:** telegraph with red tint, chip-damage bar, stun/hit effects, fairy on stage with visible rest state.
2. **P4:** dev gallery page for sprites and effects; sprite spec.
3. **P5:** concept shields; weaknesses from the Bestiary.
4. **P5:** phase pips mapped to concept clusters.
5. **P5:** rest shrines between quest steps; loot reveal screen.
6. **Later:** colour grade per region, world map. Mounts and real-time combat → Pythimoire 2.
