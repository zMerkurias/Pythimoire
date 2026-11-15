# One-shot prompt: spell / effect animation

Draft for later. Inspired by the `ref/` tech demo (first-person elemental sandbox): telegraph, burst, lasting aftermath, per-element color identity, particle-driven. Fill the `[BRACKETS]`, paste into a fresh session.

---

## Prompt

You are adding a **cast effect system** to Pythimoire (2D, vanilla JS, no new dependencies unless I say so). Read `prototypes/README.md`, `prototypes/shared/`, and the existing UI of `[p1 | p2]` first, and match its current visual style (palette, fonts, line weight, corner radii). Do not restyle anything outside the effect layer.

### Goal
A reusable `fx` module that plays a named effect on a target element or point. First effect to build: **`[EFFECT_NAME, e.g. "seal" = correct answer seals a monster]`**. Trigger it from `[EVENT, e.g. trial answered correctly]` via the existing event bus in `prototypes/engine/events.js`.

### Every effect has three phases
1. **Telegraph (0.3–0.6s):** a rune circle or glow forms at the target. Layered rings rotating at different speeds, glyph marks, a soft light-up. Builds anticipation.
2. **Burst (0.2–0.5s):** a sharp release. Particles in 2-3 sizes, a shockwave ring, a brief screen flash or small shake (≤4px, respects reduced motion). Ease-out, never linear.
3. **Aftermath (persists):** a lasting state change on the target, such as a scorch mark, frost sheen, regrown sprout, or sealed glyph. This is what makes it feel earned. It must survive re-render and be cleared by an explicit reset.

### Visual rules
- One **color identity per element**, drawn from CSS variables: `[fire: #..., frost: #..., growth: #..., arcane: #..., wind: #...]`. One hue family per effect plus one hot highlight. Calm base, saturated accent.
- Particles do the heavy lifting: embers, petals, shards, motes. Cap at `[~150]` live particles. Pool and reuse objects.
- Soft glow via layered blur or `mix-blend-mode: screen`. No hard black outlines on effects.
- Add one atmospheric layer while an effect plays (vignette or color-grade tint), fading out afterward.
- Minimal HUD. The effect should be readable without text.

### Technical constraints
- Canvas 2D overlay for particles, CSS/SVG for rune circles. Single `requestAnimationFrame` loop that sleeps when idle.
- Time-based (delta time), not frame-based. Must look the same at 30, 60 and 144 fps.
- Honor `prefers-reduced-motion`: drop shake and flash, shorten the effect, keep the aftermath.
- Public API: `fx.play(name, { target, intensity, onDone })` and `fx.clear(target)`. Effects are data-driven presets (timings, colors, counts), so adding a new element is a config entry, not new code.
- No effect may block input or change game logic. It only reacts to events.

### Process (follow in order)
1. Summarize the existing visual style in 5 lines and confirm the palette you will reuse.
2. Build the module and the one effect.
3. Add a **preview page** `prototypes/fx-preview.html` with buttons for each phase, a speed slider (0.25x to 2x), and a reduced-motion toggle.
4. **Run it and screenshot** each phase (telegraph, burst, aftermath) in the browser. Look at the screenshots, list what looks wrong, fix it, and re-capture. Do at least two rounds.
5. Wire it to the real event and verify the trial flow still passes `prototypes/tests`.
6. Report: files changed, how to add a new element, known limitations.

### Done when
- The three phases are visibly distinct in screenshots.
- Aftermath persists and clears correctly.
- Existing tests pass, no console errors, stable at 60 fps with the particle cap.

---

## Notes for later

- Biggest lever is step 4 (screenshot, critique, fix). Do not skip it.
- For more variety, run a follow-up per element: "Add `[frost]` as a preset only. Reuse the module, do not fork it."
- If the result feels flat, ask for the specific missing piece: "stronger anticipation", "more layered particles", "longer aftermath", rather than "make it better".
- Reference: `ref/fable 5.2 techdemo.mp4`. Good timestamps to study are the rune circle layering on Explosion and the debris on Singularity.
