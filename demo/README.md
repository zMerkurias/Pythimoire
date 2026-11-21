# Gameplay demo (PWA)

One stage: Archer + Noctis vs the Iron Golem. Vanilla JS, no dependencies, offline after first load.

Run from the **repo root** (the demo imports `prototypes/engine/combat.js`): `python -m http.server 5182 --bind 127.0.0.1` (or the `demo` entry in `.claude/launch.json`), open http://localhost:5182/demo/. Add `?seed=123` to replay a fight exactly; the seed of every fight is printed in the 📜 Chronicle.

Controls: ← → / A D move · E / Space interact · 1–4 answer · touch buttons on phones.

Covers: Quest checklist → rune-pillar Trial (why for every option, hint ladder 1–4) → boss fight
(Twin Arrow opening, Combo 1/2/3 cap, boss telegraph, Fortify armor, Noctis energy 3 / hint cost 1 /
recovery, Mind Acceleration removes a wrong option + clue, reworded Echoes of missed questions, Amulet resonance
+ Chrono Reversal, ordered engine events in the 📜 Chronicle) → Codex/Mastery summary → Secret Scroll (no help).
A defeat offers a rematch that starts with the missed questions, reworded.

Combat rules are not in this folder: `game.js` calls the pure engine in `prototypes/engine/combat.js` and only animates its events.
Numbers come from `prototypes/content/combat-fixture.json`, a labeled **test fixture** that fills COMBAT's open decisions for
prototyping only: abilities are free actions; Mind Acceleration costs 2 energy, once per fight; recovery still allows hint
levels 1–2 for free; Chrono Reversal needs full resonance and rests Noctis's ability 4 turns; Twin Arrow starts the combo at 1.
Demo-only progression XP (`XP` in `game.js`) is not engine data.

Art: `art/art.px.js` (pxl), rebuilt with `node <pxl>/bin/pxl.js build art.px.js` then copy `out/anims/*.png out/sprites/*.png` here.
Sound: WebAudio synth only, off by default (toggle on the title screen or 🔇).
