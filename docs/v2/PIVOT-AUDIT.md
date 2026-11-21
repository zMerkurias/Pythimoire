# v2 pivot audit — 2026-11-22

Status: **proposal, awaiting owner sign-off.** Nothing was deleted or migrated. Inputs: `docs/PYTHIMOIRE_BRIEF_v2_PROPOSED.md`, `docs/PYTHIMOIRE_PRD_v2_PROPOSED.md`, `docs/CLAUDE_CODE_PYTHIMOIRE_V2_PIVOT.md`, every doc in `docs/`, every source file under `prototypes/` and `demo/`, and the reference images in `ref/WS/`.

Companions: [DOC-CHANGES](DOC-CHANGES.md) (old→new requirements, doc edits, open decisions) · [ADR-001-engine](ADR-001-engine.md) · [ROADMAP](ROADMAP.md) (style gate, vertical slice, test plan).

## 1. Checkpoint (done, reversible)

| Ref | Points at | Holds |
|---|---|---|
| branch `v1` | `7af35d3` | All v1 work, including the previously uncommitted combat engine, its tests, fixture, audit, master prompt, CLAUDE.md, CREDITS.md and the demo rewired to the engine |
| tag `v1-final` | `7af35d3` | Same commit, immutable marker |
| branch `v2` | from `v1` | v2 drafts + this audit. Pivot work happens here |
| `docs-and-demo-update`, `main`, `prototypes-ui`, `origin/*` | unchanged | Not touched. Nothing pushed |

Test baseline on `v1`: `node --test prototypes/tests/` → **36 pass, 0 fail**.
Visual baseline: [title](baseline/v1-demo-title.jpg), [world](baseline/v1-demo-world.jpg) (demo at `?seed=42`).

## 2. What v1 actually is (facts)

The demo is a **one-axis side scroller**: x-only movement along a fixed ground line (`GROUND = 150`) on a 960 px strip, parallax sky, 3 pillars and 6 trees as flat sprites. No depth axis, no collision geometry, no camera other than horizontal follow. It is not navigable 2.5D, and no amount of polish would make it so.

| Demo feature | Real or mocked |
|---|---|
| Combat (Twin Arrow, Combo, telegraph, Fortify, Noctis energy/ability, echoes, Amulet) | **Real**: `step()` from `prototypes/engine/combat.js`; the demo only animates events |
| Seeded replay (`?seed=`) | Real |
| Trial with hint ladder and a why per option | Real, but rules are inline in `game.js`, not the tested `trials.js` |
| Quest checklist | Mock: 4 booleans in `G.quest`, no quest model |
| Codex / Mastery | Mock: a table on the victory screen |
| Secret Scroll | Mock: one hard-coded question |
| XP | Demo-only `XP` constants in the presenter |
| Save | **None**: the demo never writes storage; reload loses everything |
| World / NPC / enemy | Flat sprites on one line; the "NPC" is Noctis following the player |
| `demo/vendor/pixelfx` (2.9 MB, MIT) | **Unused**: vendored, no file imports it |

## 3. Code inventory and disposition

Sizes are line counts. "Port" means re-implement in the v2 engine with the JS version kept as the parity oracle (see ADR-001), not copy.

| Module | Lines | Kind | Disposition | Why |
|---|---|---|---|---|
| `prototypes/engine/combat.js` | 327 | Pure, seeded, tested | **Preserve + port** | The real asset. Implements COMBAT.md order, invariants, seeded RNG, events |
| `prototypes/tests/combat.test.mjs` | 339 | Tests | **Preserve**; convert to golden logs | Becomes the cross-runtime contract (seed + actions → event log JSON) |
| `prototypes/content/combat-fixture.json` | — | Test fixture | **Preserve** (still not canon) | Numbers for open decisions; stays labeled |
| `engine/trials.js`, `rules.js`, `hints.js`, `pack.js` | 132 | Pure | **Preserve + port** | Grading, anti-farm XP, hint ladder, pack checks. Fix on port: `pickNext` defaults to `Math.random`; `recordTrial` sets `independent` on the first hint-0 success, so it cannot express "later" independent success (L5) |
| `engine/progress.js` | 64 | Schema + migrate + localStorage adapter | **Port the schema/migrate idea; replace the adapter** | Versioned save is required (P3); `Date.now()` in `addChronicle` breaks purity |
| `engine/events.js` | 15 | Bus | Replace | Godot signals (or a tiny bus in the chosen stack) |
| `engine/boss.js` + its tests | 67 | Hearts boss model | **Archive** (v1 only) | Superseded by COMBAT.md |
| `shared/app-core.js` | 126 | UI-independent glue | Archive; keep the idea | Chronicle-from-events pattern is worth repeating |
| `shared/strings.js` | 233 | EN/VI strings | **Port as locale CSV** | Rank/toast strings carry the dropped ninja theme; re-theme on port |
| `shared/dom.js`, `p1/`, `p2/` (+52 KB CSS) | ~1 100 | DOM skins | **Archive** | Stale ninja theme, DOM-only, quiz-first screens |
| `content/sample-pack.json` | — | 9 trials + echoes + fairy lines | **Preserve trials**, re-theme ranks/lines | Content with a why per option is expensive to rewrite |
| `demo/game.js` `Q[]`, `TRIAL`, `SCROLL` | ~70 | Content | **Extract** into a pack | 10 combat questions, each with an echo variant and their own whys, hints and clues |
| `demo/game.js` rest | ~410 | Canvas, movement, FX, synth SFX | **Archive** | Off-target presentation |
| `demo/*.png`, `demo/art/` | — | 14–22 px pxl sprites | Archive | Pixel density and scale chosen for a side view |
| `demo/sw.js`, `manifest.webmanifest` | — | PWA shell | Archive if ADR picks Godot | |
| `demo/vendor/pixelfx` | 2.9 MB | Unused vendor | **Remove from v2** in the retirement change (kept in v1) | Dead weight; JS canvas effects do not port to a 3D engine |
| `docs/source/*.docx` | — | Owner source drafts | Keep | **Not read in this audit** (binary) |

Reusable logic total: ~540 lines of pure JS plus ~430 lines of tests plus content JSON. That is small enough that **engine choice should not be driven by JS reuse** (see ADR-001).

## 4. Demo retirement plan (each step is its own reviewed commit on `v2`)

| Step | Change | Gate |
|---|---|---|
| R0 | Checkpoint: `v1` branch + `v1-final` tag | **Done** |
| R1 | Extract demo questions into `content/packs/python-basics/` JSON with a validator test; generate golden combat logs from the JS engine | Owner approves pivot |
| R2 | Mark `demo/` and `prototypes/p1`, `p2` deprecated (README banner, launch.json note). No feature work on them | Same |
| R3 | Move JS engine + tests to `legacy/js-engine/` as the parity oracle | ADR-001 approved |
| R4 | Delete `demo/`, `prototypes/p1`, `p2`, `shared/dom.js`, `engine/boss.js` from `v2`, listing every removed path in the commit body | v2 battle reaches parity with the golden logs (Roadmap M4) |

No step uses force push, `reset --hard` or bulk `rm -rf`. Everything removed stays reachable at `v1-final`.

## 5. Reference observations (`ref/WS`, `ref/AOL`)

- **WitchSpring images (3 stills + 1 key art):** fully 3D chibi characters and creatures; steep elevated three-quarter camera (~50–60° pitch); chunky stylized foliage clumps and boulders; soft daylight, light bloom, floating motes; visible field enemies; compact top-left HUD; zone name top right; a separate boss arena with a lower camera.
- **Ash of Light** (from `REFERENCE-ash-of-light.md`; clips not re-watched today): pixel sprites in a simple 3D world; quality comes from lighting, tilt-shift, bloom and feedback, not asset volume; one pixel density is the rule it breaks.
- The two use **different character techniques** (3D chibi vs pixel billboard). That is exactly the art-style gate in [ROADMAP](ROADMAP.md) §1.

## 6. Where v1 went wrong (for the record)

v1 followed its documents faithfully: PRD put the world map out of MVP, the Ash of Light study recommended a static battle plate, and the master prompt fenced navigation into an optional spike. The demo was the correct output of those documents and the wrong output for the owner's intent. The fix is the document change in [DOC-CHANGES](DOC-CHANGES.md), not more demo work.
