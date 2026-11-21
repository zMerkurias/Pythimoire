# ADR-001: Engine for Pythimoire v2

- **Status:** Proposed. Needs owner sign-off before any migration.
- **Date:** 2026-11-22
- **Precondition:** the owner confirms traversal-first (PRD v2 §4). If v2 is rejected, this ADR is void and v1's web stack stands.

## Context

v2 needs a walkable 3D region, elevated diagonal camera, collision, lighting and shadows, animated characters, interaction, a turn-based battle scene, heavy text/code UI in EN/VI, offline play, versioned saves, Windows first and Android next.

Facts from the audit ([PIVOT-AUDIT](PIVOT-AUDIT.md) §3):
- Reusable pure logic is **~540 lines of JS** (combat 327, trials/rules/hints/pack 132, progress 64, bus 15) plus ~430 lines of tests and content JSON.
- No renderer, scene graph, physics, asset loader, save layer or build system exists to reuse. The demo's canvas code is off-target.
- Godot 4.7.2-stable is available (owner download, `~/Downloads/Godot_v4.7.2-stable_win64.exe/`). The style-gate spike ran on it: Vulkan Forward+, RTX 4060 Laptop, ~1.3–1.6 ms/frame for a small lit meadow, scene built and captured from code with no editor step.

## Options

| Criterion | A. Godot 4 (GDScript), one project for Windows + Android | B. Existing PWA + Three.js (+ Capacitor) |
|---|---|---|
| 3D world, camera, lights, shadows, fog, glow | Built in, editor-authored | Manual; post FX via extra libraries |
| Collision, character controller | `CharacterBody3D`, physics, navmesh built in | Write it or add a physics library |
| Scene authoring | Scene editor; `.tscn` files are text, diffable, agent-editable | No editor; levels from Blender → glTF + code |
| Pixel billboard or 3D chibi characters | `AnimatedSprite3D` (billboard, shaded, shadow-casting) or skinned glTF + `AnimationTree` | Both possible; all wiring manual |
| Text/code question UI | `RichTextLabel` (BBCode), `CodeEdit` with highlighting; adequate, needs font/scale work | **Best**: DOM/CSS, native text, accessibility |
| EN/VI localization | Built-in CSV translations (matches PIPELINE's `key,en,vi` plan) | Existing `strings.js` |
| Offline | Native builds are offline by default | Existing service worker |
| Saves + migration | `user://` JSON, write-temp-then-rename; port `migrate` | Existing localStorage adapter; IndexedDB planned |
| Reuse of JS rules | **Port** ~540 lines; prove parity with golden logs | **Direct** reuse, zero port |
| Tests | gdUnit4 or GUT, headless `godot --headless` in CI | `node --test` as today |
| Mobile | Mobile renderer, native Android export | WebView via Capacitor; WebGL perf and battery vary by device |
| Distribution for a closed alpha | Download builds; web export possible (GDScript, Compatibility renderer) | A URL; easiest |
| Long-term ceiling | A game engine | A renderer; the engine is ours to build |
| Dependencies | One binary, MIT | three.js + physics + post FX (vendored for offline); breaks "no dependencies" |

## Effort judgment (not measured)

- **Port cost under A:** the combat engine is a self-contained state machine with no browser API. Porting it plus the trial/XP/hint rules is roughly one to two build sessions, and parity is checkable mechanically. The one trap: mulberry32 relies on 32-bit `Math.imul` and `>>> 0`; GDScript ints are 64-bit, so every step needs `& 0xFFFFFFFF` masking and an `imul` helper. A golden-log test catches any slip.
- **Plumbing cost under B:** camera, character controller, collision against authored geometry, scene loading, lighting/shadow tuning, interaction system, animation state and a level pipeline. That is more work than the port, and it recurs for every feature Godot ships with.

The JS reuse that favors B is real but small. The engine features that favor A are large and recurring.

## Decision (proposed)

**Option A: Godot 4.7.2, GDScript**, pinned in `game/project.godot` (`config/features`).
- GDScript, not C#: C# cannot target Godot's web export, and GDScript keeps one toolchain.
- Rules live in plain `RefCounted` classes with no node, scene or `Engine` access, mirroring today's purity rule. Presenters subscribe to the event list `step()` returns.
- The JS engine moves to `legacy/js-engine/` as the **oracle**: a Node script writes golden JSON logs (config + questions + seed + action list → events + final state); GDScript tests replay them and must match event for event. JSON content packs stay engine-neutral.
- Forward+ renderer for PC; check the Mobile renderer at D7.

## Consequences

- PWA, service worker and `node --test` stop being the product path. Content packs, COMBAT.md and the golden logs carry over.
- Text-heavy UI needs deliberate work (font sizes, code blocks, wrapping, EN/VI) — the main area where Godot is weaker than the DOM. Budget it in D5.
- Visual verification needs the Godot binary and a screenshot/movie capture step (`--write-movie` or a capture script); "it compiles" is not done (PRD v2 §12).
- Closed-alpha distribution changes from a URL to builds (decision D-8).

## Fallback and exit criteria

Run Roadmap M1 (traversal greybox) in Godot first. Switch to B only if M1 shows a blocker, for example: the agent workflow cannot reliably author and verify scenes, or Windows export fails. A failed M1 costs one milestone, not the project.
