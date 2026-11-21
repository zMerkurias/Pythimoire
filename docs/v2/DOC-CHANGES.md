# v2 documentation change proposal

Status: **proposal.** No v1 doc has been edited. On approval, these land as one focused doc commit on `v2`; v1 text stays in git at `v1-final`.

## 1. Conflicts and how v2 resolves them

| v1 says | v2 draft says | Proposed resolution |
|---|---|---|
| BRIEF pillar 1: "Learning first, RPG second" | "Game-first experience; learning-driven mechanics" | Adopt v2 wording, plus an explicit floor: *a feature may not weaken correctness, explanations, hint fairness or mastery evidence.* Learning rigor becomes a constraint, not the identity |
| PRD: world map out of MVP | One navigable region is M (W1–W7) | Adopt. Multi-region stays L (W8) |
| REFERENCE-AoL §4: static 2.5D battle plate, web stack | True spatial world | Mark §4 superseded; keep the visual study |
| PIPELINE phases start with content/quiz modules (P1 learning core) | D2 traversal first, then integrated encounter | Adopt D0–D7. Learning modules are ported, not rebuilt, so they are not on the critical path |
| BRIEF platform: "Offline-first web app (PWA)" | Platform is a technology decision (ADR) | Adopt. Product requirement becomes "offline play" (P4), not "PWA" |
| WIREFRAMES: mobile-first portrait | PC first, mobile milestone D7 | Adopt; portrait study overlay becomes an open decision (D-4 below) |
| COMBAT rules and invariants | Retained | No change without a COMBAT.md edit + test |

## 2. Requirement traceability (old ID → new ID)

| v1 | v1 pri | v2 | v2 pri | Note |
|---|---|---|---|---|
| L1 why per option | M | L1, L2 | M | Retained |
| L2 echoes, missed first | M | L4 | S | **Downgrade flagged.** The engine already does echoes in combat; propose keeping in-combat echoes M, spaced revisit S |
| L3 quest steps, XP once | M | W5, W6, W7 | M | Quests move into the world; "reward once" retained in W7 |
| L4 Codex | M | L5 | S | Downgrade, accepted for the slice |
| L5 mastery needs a later independent success | M | L5 | S | **Invariant retained regardless of priority**: no slice code may set `mastered` from one fight |
| L6 hintLevel per attempt | M | L3 | M | Retained |
| L7 Secret Scroll | S | — | — | **Silently dropped in v2 draft.** Propose L-priority row |
| L8 Bestiary | S | — | — | Dropped. Propose L row; Bestiary foes fit visible world enemies well |
| L9 staged unlocks | S | — | — | Dropped. Propose L row |
| C1 9 class/fairy pairs | M | B5 | S | Slice = Archer + Noctis + Amulet only |
| C2 deterministic | M | B2 | M | Retained; golden logs across runtimes |
| C3, C5 one test per ability | M | B5, B6 | S/M | Retained as test rule |
| C4 fairy energy/recovery visible | M | — | — | **Not explicit in v2.** Propose adding to V5 acceptance |
| C6 Amulet, Lumi → Amulet order | M | §7 | M | Retained |
| C7 telegraph | M | B3 | M | Retained |
| C8 rematch with echoes, no XP loss | S | B4 | M | "Rematch uses missed items first" not explicit; propose adding |
| C9 numbers from config | M | — | — | **Missing.** Propose adding to P2 acceptance |
| C10 fight log | S | V5, B7 | M | Retained in spirit |
| P1 offline | M | P4 | M | Retained |
| P2 phone + laptop | M | P5 | M PC / S mobile | Accepted |
| P3 export/import, no lost progress | M | P3 | M | Retained |
| P4 report-a-question | M | — | — | **Missing.** Propose adding (cheap, protects content quality) |
| P5 invite-only alpha | M | — | — | **Missing.** Native builds change distribution; becomes open decision D-8 |
| P6 reduced motion | S | V6 | S | Retained |
| Rule: diminishing XP on repeats | — | — | — | **Missing.** Propose adding to L section |
| Rule: no model decides outcomes | — | Non-goals | — | Retained |

## 3. Per-document edits

| Doc | Proposed change |
|---|---|
| `BRIEF.md` | Replace pitch, north star, pillars, loop, visual target, platform with v2 draft. **Keep** v1's systems tables (classes, fairies, Amulet, hint ladder, Bestiary…) as the roadmap systems list; the v2 draft omits them |
| `PRD.md` | Replace with PRD v2 plus §2 traceability and the five re-added rows (L7–L9 as L, C4, C9, P4, anti-farm). Set D0 done |
| `COMBAT.md` | No rule change. Add "Proposed resolutions" (§4 below). After the owner picks, settle each decision and update the fixture status |
| `PIPELINE.md` | Architecture: content packs → pure rule modules → state + events (signals) → presenters (world, battle, UI). Replace IndexedDB/SW/Capacitor with the ADR's save and export targets. Phases → D0–D7. Test pipeline adds golden-log parity, headless scene tests, screenshot + frame-time capture |
| `FLOWCHARTS.md` | Add: exploration loop; encounter handoff (world → lock → battle → result → restore); game-state machine (Overworld ↔ Dialogue ↔ Battle ↔ Result ↔ Pause/Study). Replace the screen map |
| `WIREFRAMES.md` | Landscape: overworld HUD (HP, fairy, zone, prompt), TALK/INSPECT/ENGAGE prompt, battle (arena top, question panel bottom/right, telegraph), study panel. Phone portrait study overlay later |
| `IDEAS.md` | World map → W8 (L). Record rejection: "static side-view battle plate as product visual". Mounts, real-time combat stay rejected |
| `WORKFLOW.md` | Definition of done adds: playtest, screenshot, frame-time number, save/reload check for world-state changes. Engine-specific test commands |
| `REFERENCE-ash-of-light.md` | Mark §4 "Engine direction" superseded by ADR-001 |
| New `REFERENCE-witchspring.md` | Study notes from `ref/WS` (camera pitch, field enemies, foliage clumps, arena transition), no assets |
| `CLAUDE.md` | Rewrite after ADR approval: commands, layout (`game/`, `content/`, `legacy/`), v2 rules (navigable world in scope; JS engine is the oracle; never settle COMBAT decisions silently) |
| `README.md`, `DEVLOG.md` | Status + pivot entry |

## 4. COMBAT open decisions — proposals, not settled

The slice needs 1, 2, 3, 4, 7, 8 and the combo question. 5 and 6 involve Mage and Lumi, which are outside the slice; they can wait without blocking.

| # | Decision | Option A (current fixture) | Option B | Recommendation |
|---|---|---|---|---|
| 1 | Base HP, boss damage | Player 12; Golem 13; hits 2/0/2/3 | Derive from target fight length (e.g. 6–8 turns) via the sim | A for the slice; B before more bosses |
| 2 | Abilities cost a turn? | Free action before answering | Costs the turn | A for fairy abilities (they modify the next question); Knight/Mage decide later |
| 3 | Ability energy cost; recovery blocks hints? | Mind Acceleration costs 2, once per fight; levels 1–2 free while recovering | Ability free, cooldown only | A. It also matches IDEAS #2 |
| 4 | "4-turn recovery" vs +1/turn regen | Two named timers: energy regen (hints) and ability rest (4 turns after Chrono) | One timer: energy to 0, regen +1/turn | A, renaming "recovery" to **ability rest** so the two never share a word |
| 5 | Mage standard ability | — | — | Defer (not in slice) |
| 6 | Lumi and Chrono both in one fight | — | — | Defer; draft priority implies yes, sim must show no infinite survival |
| 7 | Resonance pre-fight or in-fight | Charges in fight from 0, threshold 3 | **Charged in the world** by independent trial answers before the fight | A for the slice; B is a strong v2 hook linking exploration to combat — owner's call |
| 8 | Telegraph and question selection | Fixed per-boss action cycle; seeded shuffled deck; echoes due 2 turns later | Telegraph chosen by rule from player state | A |
| — | Does Twin Arrow start the combo? | Yes: first standard hit deals 2 | No: deals 1 | Owner's call; COMBAT says "1/2/3" |

## 5. Other decisions required (not invented here)

| ID | Decision | Options | Lean |
|---|---|---|---|
| D-1 | Engine | Godot 4 / Three.js PWA | Godot 4 (ADR-001) |
| D-2 | Character art | Pixel billboard / 3D chibi | Decided by test (ROADMAP §1) |
| D-3 | Battle camera | Separate arena scene / in-place in the world | Separate arena with the world's lighting and props (WitchSpring does this for bosses); simpler to read |
| D-4 | Mobile study layout | Landscape-only with panel / portrait overlay | Defer to D7 |
| D-5 | Study shortcut | Grimoire pause panel / shrine fast-travel / both | Grimoire panel always; shrines optional |
| D-6 | Sample topic | Python basics (de facto) / other | Python basics, needs confirmation |
| D-7 | Theme renames | Ranks and fairy lines still ninja-themed | Rewrite with the pack extraction (R1) |
| D-8 | Alpha distribution | Private download (itch.io restricted / direct) / web export | Decide before D6 |
| D-9 | Fate of the PWA | Retire / keep as a lightweight study companion that shares packs | Retire for now; packs stay portable |
