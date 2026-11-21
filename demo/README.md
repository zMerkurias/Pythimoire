# Gameplay demo (PWA)

One stage: Archer + Noctis vs the Iron Golem. Vanilla JS, no dependencies, offline after first load.

Run: `python -m http.server 5180 --directory demo` (or the `demo` entry in `.claude/launch.json`), open http://localhost:5180.

Controls: ← → / A D move · E / Space interact · 1–4 answer · touch buttons on phones.

Covers: Quest checklist → rune-pillar Trial (why for every option, hint ladder 1–4) → boss fight
(Twin Arrow opening, Combo 1/2/3 cap, boss telegraph, Fortify armor, Noctis energy 3 / hint cost 1 /
recovery, Mind Acceleration removes a wrong option + clue, Echo of missed questions, Amulet resonance
+ Chrono Reversal, ordered engine events in the 📜 Chronicle) → Codex/Mastery summary → Secret Scroll (no help).

Art: `art/art.px.js` (pxl), rebuilt with `node <pxl>/bin/pxl.js build art.px.js` then copy `out/anims/*.png out/sprites/*.png` here.
Sound: WebAudio synth only, off by default (toggle on the title screen or 🔇).
Open decisions picked for the demo: abilities are free actions; Mind Acceleration costs 2 energy, once per fight;
recovery still allows hint levels 1–2 for free; Chrono Reversal needs full resonance and rests Noctis's ability 4 turns.
