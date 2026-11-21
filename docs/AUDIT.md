# Repository audit — 2026-11-22

Scope: audit only (no code changed). Branch `docs-and-demo-update` @ `65f4d59`. Labels: **fact** = observed in code/run; **intent** = documented only; **decision** = unresolved.

## 1. What runs today (facts)

| Runtime | Path | Status |
|---|---|---|
| Engine tests | `prototypes/tests/engine.test.mjs` | `node --test prototypes/tests/` → 10 pass, 0 fail, exit 0 (Node v26.13.0). Covers XP, echoes, assistance flag, ranks, hearts-boss, hint-4 strike, fairy voice, `migrate`. |
| Prototype skins p1/p2 | `prototypes/p1`, `prototypes/p2` | Static ES modules over `engine/` + `shared/app-core.js`; localStorage save. **Not visually verified** this session (browser pane refused localhost). |
| Gameplay demo PWA | `demo/` | Single-file canvas game, service worker, manifest. **Not visually verified** (same reason). |
| Build / validator / CI | — | None. No `.github/`, no Python validator, no schemas, no Markdown→JSON pipeline. |

Two engines exist and share no code: the tested `prototypes/engine/` (hearts-based boss, ninja theme) and the untested inline combat in `demo/game.js` (COMBAT.md event order).

## 2. Requirement evidence (PRD M items, plus notable S)

| Req | Present? | Paths | Gap / risk | Action |
|---|---|---|---|---|
| L1 why per option | Partial | `engine/pack.js`, `demo/game.js` Q[] | **Bug (fact):** demo echoes (`Q[].e`) have no `why`; `nextQuestion` keeps the source question's `why`, so echo feedback explains the wrong options (e.g. Indexing echo about `"rune"` cites `'p'`, `'t'`). | Give echoes their own `why`; validate echo variants in demo. |
| L2 echoes, missed first | Yes (prototypes) | `trials.js pickNext`, test | Demo schedules echoes at `turn+2`, untested. | Unify on engine. |
| L3 quest steps, XP once | No | demo `G.quest` flags only | No quest model or once-only XP claim. | P1. |
| L4 Codex | No | demo victory table | No archive/highlights/backlinks. | P1. |
| L5 mastery, later independent success | **Violated in demo** | `demo/game.js victory()` | `solo && !wrong → 'mastered'` within the same fight; prototypes only store `independent` boolean, no 4 states. | Mastery module with timestamped evidence. |
| L6 hintLevel per attempt | Partial | `trials.js` stores `maxHint` per question | Not a per-attempt record. | Attempt log. |
| C1 9 class/fairy pairs | No | demo: Archer + Noctis only | | P3. |
| C2 deterministic | **No** | `demo/game.js:139,149` | `shuffle` and `pickRemoval` use `Math.random`; no seed, no replayable log, no event IDs. | Seeded RNG + pure `CombatState`. |
| C3/C5 abilities, one test each | No tests | demo: Twin Arrow, Combo, Mind Acceleration | Knight, Mage, Lumi, Tsubaki absent. | P3. |
| C4 energy/recovery visible | Yes (demo, untested) | `renderFairy` | | Test after extraction. |
| C6 Amulet, priority Lumi→Amulet | Partial | `resolveAnswer` | Chrono present; Lumi absent so priority unverifiable. | P3. |
| C7 telegraph | Yes (demo) | `showTurn` mRight | Fixed 4-step rotation. | Decision 8. |
| C8 rematch with missed (S) | **UI claims it, code doesn't** | `demo defeat()` | Defeat screen says missed questions "come back first", but `startCombat → newCombat` reshuffles and drops echoes. | Fix claim or implement. |
| C9 numbers from config | Partial | demo `CFG`; prototypes `pack.rules` | Demo has literals: quiz XP `[10,8,6,4,2]`, combat XP `10/6`, victory `+50`, boss actions inline. Rewards are computed in the presenter (`answer()`), not the engine. | Move to pack/config. |
| P1 offline | Partial | `demo/sw.js` network-first + cache fallback | Prototypes have no SW and load Google Fonts (p1, p2, index) → not offline. No two-failed-starts fallback. | |
| P2 phone + laptop | Unverified | `demo/manifest.webmanifest` `orientation: landscape` | Conflicts with portrait-first WIREFRAMES. | Decide; screenshot 390×844. |
| P3 export/import | No | `progress.js migrate` only | No backup-before-migrate, no export. | |
| P4 report button | No | | | |
| P5 invite-only | No (intent) | `prototypes/README.md` Cloudflare Access plan | Vendor undecided (PRD). | |

## 3. Stale / conflicting items

- `README.md`: "planning; no product code yet" — false; prototypes, demo and tests exist.
- `prototypes/` theme is the **abandoned** ninja/washi direction: kanji ranks (`minarai`, `genin`, `chunin` …) in `sample-pack.json`, boss `off_by_one_oni`, "会心" crit, Shippori Mincho font, README "Pixel washi". p2 "shrine boss arena".
- Prototype boss model (HP = pool size, 3 hearts, hint scrolls) ≠ COMBAT.md (`CombatState`, classes, fairy energy, Amulet).
- Ports: `package.json` 5173, `prototypes/README.md` 5174, `.claude/launch.json` 5175.
- `tests/engine.test.mjs` header says `prototype/tests` (singular).
- `engine/pack.js` says the full validator "lives in Python" — it doesn't exist.
- PIPELINE specifies a `key,en,vi` CSV; code uses `shared/strings.js` objects. Divergence, not yet a decision.
- Sample pack: 9 trials (PRD/PIPELINE target ~30).
- `docs/source/*.docx` (2 files) not read in this audit; `Combat and Abilities draft.txt` assumed reflected in COMBAT.md.

## 4. Assets and licences

- No `CREDITS.md` anywhere (PIPELINE says a missing line fails the build).
- Demo sprites: original, authored as code in `demo/art/art.px.js` (pxl, MIT tool) — provenance clear, needs a CREDITS line.
- p2 textures: painted in code at runtime — original.
- Fonts via Google Fonts CDN (Pixelify Sans, Literata, JetBrains Mono, Shippori Mincho B1, Jacquard 12, Alegreya) — OFL, but undocumented and an offline blocker.
- `ref/` (git-ignored, present): `AOL/` 4 clips, `fable 5.2 techdemo.mp4`, `WuWa_Survival_Windows(2.0.2)`. Not inspected frame-by-frame here; `REFERENCE-ash-of-light.md` is the only study used. Third-party; study only.

## 5. Decisions required

**COMBAT open decisions** — demo picked temporary answers (`demo/README.md`); none are canon:

| # | Decision | Demo fixture | Note |
|---|---|---|---|
| 1 | Base HP / boss damage | player 12, boss 13, dmg 0/2/3 | |
| 2 | Abilities cost a turn? | free action | |
| 3 | Ability energy cost; recovery locks hints? | Mind Accel. costs 2, once/fight; levels 1–2 free while recovering | Matches IDEAS #2 proposal |
| 4 | 4-turn recovery vs +1/turn regen | both: regen for energy, separate 4-turn `lockTurns` for ability after Chrono | Two timers; needs a single model |
| 5 | Mage standard ability | not implemented | |
| 6 | Lumi and Amulet both in one fight | untested (no Lumi) | |
| 7 | Resonance pre-fight or in-fight | starts 0 in-fight, threshold 3 | |
| 8 | Telegraph / question selection | fixed 4-step cycle; shuffled deck + echoes at turn+2 | |
| — | Archer combo after Twin Arrow | opening sets `combo=1`, so first standard hit deals 2 | COMBAT says 1/2/3; clarify whether opening counts |

**Static diorama vs navigable world:** the demo is a side-scrolling 1-axis walk with parallax layers and a fixed-height ground line — it is a composited 2D stage, **not** a navigable 2.5D world. Real navigation stays an isolated R&D spike (master prompt §11) pending an approved PRD change.

**Other:** portrait vs landscape demo; locale CSV vs JS strings; keep or retire p1/p2 skins given the theme reset; sample topic (Python basics is de facto, not approved).

## 6. Recommended next milestone

**Status (same day):** done. See DEVLOG 2026-11-22. C2, the L1 echo-why bug, the C8 false claim and the L5 same-fight mastery issue are fixed for the demo scope. The table above stays as the baseline snapshot.


Smallest safe step that needs no open decision: **P3 foundation** — extract demo combat into a pure `prototypes/engine/combat.js` (`CombatState`, injected seeded RNG, ordered events with stable `id`/`seq`, config object passed in), with `node --test` for decision-independent invariants (answer resolves once, HP clamp, shield ≥ 0, stun skips boss, Archer reset on wrong, Noctis never removes the correct option, boss at 0 HP ends immediately, same seed → same log). Keep the demo's fixtures in a file labeled as test-only. Then rewire `demo/game.js` to consume events. Quick fixes alongside: echo `why` bug, false rematch claim, README status line.
