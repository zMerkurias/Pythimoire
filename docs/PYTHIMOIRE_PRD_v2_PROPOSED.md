# Pythimoire PRD v2 — Navigable Fantasy-Science Learning RPG (PROPOSED)

> **Decision draft — NOT YET MERGED.** This PRD deliberately changes the former PWA study-companion MVP into a navigable RPG vertical slice. The original PRD, BRIEF and COMBAT documents remain historical sources. Approved learning/combat rules are preserved unless a conflict is explicitly marked for decision.

## 0. Status and authority
- This file is a **proposed replacement** for the existing PRD, not proof of implementation.
- Owner approves the pivot, target engine/platform and scope before implementation.
- On approval update BRIEF, PIPELINE, FLOWCHARTS, WIREFRAMES, IDEAS, WORKFLOW, DEVLOG and CLAUDE.md as a **coherent documentation revision**, without erasing history or unreviewed code.
- Track every changed requirement in a traceability map `old ID → new ID / deferred / retained`, with rationale.
- Reject the old direction of a static, side-on browser quiz/battle demo as the product's visual reference. Preserve useful engine/tests/data before archiving its UI.

## 1. Product definition
**Pitch:** A stylized 2.5D fantasy-science RPG where players traverse a real world, meet characters, inspect locations, discover visible enemies, and enter deterministic turn-based knowledge battles. Learning material is woven into quests and progression, not offered solely through disconnected menu screens.

**Product principle:** Game-first experience, learning-driven mechanics. The game must be enjoyable to navigate and read, and must produce genuine learning evidence: explanations, retrieval, transfer and independent success.

### Non-goals
No hack-and-slash or reflex combat, no requirement to reproduce WitchSpring/Ash of Light content, no expansive open world, no procedural filler, no unrelated idle/grind loops, no AI deciding question correctness or battle outcomes, no demand that the first vertical slice contains every original P1–P7 feature.

## 2. References and art style lock
**Ash of Light** informs 3D-world-plus-sprite composition, sunlight, particles, depth, camera and feedback. **WitchSpring-series** references inform diagonal/elevated world camera, readable stylized terrain, walkable maps, visible encounters and turn-based transition. Their art techniques are NOT identical.

**Proposed baseline:** genuinely 3D low-poly/painterly environment viewed by an elevated three-quarter camera. Conduct a short A/B production test for character art: (A) pixel sprites with consistent density, plane orientation and world lighting; or (B) stylized/chibi 3D models. Lock one before building a full character/enemy library. Do not use a painted 2D background as the substitute for walkable terrain.

**Visual principles:** distinctive landmarks; rivers/bridges; irregular grass and tree scatter; terrain material transitions; varied terrain height where needed; sensible environment scale; soft shadows, limited bloom and atmospheric particles; consistent palette and readable silhouettes. Avoid tile-grid/checkerboard ground unless intentionally concealed in the art direction, flat lighting and reused unstyled primitives.

## 3. Platforms and technical direction
**Decision gate, not an assumption:** inspect actual source to estimate switching cost. Candidate 1: Godot 4 for a single Windows PC + Android native project (iOS later). Candidate 2: current PWA + Three.js spatial renderer with Capacitor where applicable.

Owner decision must consider: existing JS business logic portability, authoring pipeline, engine tests, text/code-question display, offline behavior, save migrations, UI localization, input devices, mobile battery/graphics and long-term maintainability.

If Godot is selected: use one Godot project for PC and mobile with platform-specific inputs/UI; plan to port deterministic JS gameplay rules to GDScript/C# (or a justified shared system), retaining JSON fixtures/schemas and golden deterministic tests. IndexedDB is web-specific; build a versioned native save system with export/import and migration. Do not claim direct reuse of browser-only JS APIs.

## 4. First playable vertical slice (MUST)
Scope a **single small, handcrafted region** with a coherent walking loop. A few minutes of real traversal should connect meaningful landmarks, not empty filler.

Must contain:
- 1 player with idle/walk directional animation, a clear silhouette and collision;
- 1 visually cohesive original outdoor scene with unevenly grouped vegetation, terrain, a path, a bridge or crossing, water, a building/camp and a magical landmark;
- 1 NPC offering a meaningful quest or dialogue and at least 1 inspect/pick/gather interaction;
- 1 visible enemy, a clear encounter trigger, deterministic turn-based knowledge combat, victory/defeat/rematch and reward/result UI;
- return to the same overworld position/world state after battle, with no instant re-trigger or duplicate reward;
- a small curated content pack with valid answers and a written 'why' for each option;
- a save/load cycle that restores quest, enemy and player state safely;
- coherent UI across gameplay and learning, with keyboard/controller support on PC as feasible and touch support for mobile milestone.

MUST NOT silently substitute a side-on, static battle plate or a menu-only home screen for these world-navigation requirements.

## 5. Requirements and acceptance
Priority M = essential to first vertical slice, S = desirable/next milestone, L = later.

### W — World and exploration
| ID | Requirement | Priority | Acceptance |
|---|---|---|---|
| W1 | True spatial 2.5D world and elevated diagonal camera | M | Player and props occupy world coordinates; moving reveals new world areas; camera follows smoothly |
| W2 | Free movement and facing | M | 8-directional movement with correct idle/walk/facing and no visible slide; keyboard works |
| W3 | Physical collision | M | Player cannot walk through house/tree/trunk/boulders or across non-navigable water; crossing works |
| W4 | Readable original environment | M | Mixed terrain, path, shoreline, bridge, building, vegetation clusters, landmark, consistent light and scale |
| W5 | Contextual interaction | M | Nearest valid entity exposes TALK / INSPECT / PICK / START; one input triggers one action |
| W6 | NPCs and visible encounter | M | Player can approach NPC and visible enemy; enemy trigger rules explicit, no unexplained random fights |
| W7 | World state after encounter | M | Correct position and state restored; repeat trigger controlled; rewards not duplicated |
| W8 | World streaming, multi-region navigation | L | Separate milestone after first slice validation |

### V — Visual, camera and assets
| ID | Requirement | Priority | Acceptance |
|---|---|---|---|
| V1 | Production art technique locked | M | A/B decision recorded for pixel sprites vs chibi 3D, with screenshots and performance data |
| V2 | Depth and occlusion | M | Props visually overlap correctly; player is not permanently hidden by roof/tree; camera not jittering |
| V3 | Cohesive lighting and shaders | M | Correct shadows/contact grounding, controlled bloom and consistent day palette; no broken materials |
| V4 | Environment detail without repetitive grid | M | Scatter, material boundaries and visible landmarks reviewed in screenshots; no unstyled placeholder boxes |
| V5 | Combat feedback | M | Telegraph, attack, damage, block, hint, fairy and amulet effects reflect engine events correctly |
| V6 | Performance profiles | S | Record frame times and platform graphics settings on target devices; reduced-motion mode |
| V7 | Asset licenses and provenance | M | Every shipped external asset has recorded source, license, attribution obligations and edit history |

### B — Battle gameplay (knowledge-based)
| ID | Requirement | Priority | Acceptance |
|---|---|---|---|
| B1 | Visible encounter enters turn-based battle | M | World input is paused or routed safely; battle starts with one correct encounter context |
| B2 | Knowledge answers drive combat | M | Questions are actions; validation follows authored answers; answer/ability outcome deterministic |
| B3 | Boss attack telegraph | M | Next action clearly signaled before it resolves; player can make an informed answer/ability choice |
| B4 | Result and return | M | Win/defeat/rematch works; no XP loss on defeat; return to world safely |
| B5 | Full 3 class / 3 fairy / Amulet balance set | S | Original COMBAT invariants met; 9 combinations per boss, later 27 combinations; staged safely |
| B6 | All 8 COMBAT open decisions resolved and documented | M before production combat | No implicit rule invention; chosen rules + config keys + tests |
| B7 | Event-driven presentation | M | Animation receives battle events and state snapshots, never calculates hits/damage itself |

### L — Learning correctness and accessibility
| ID | Requirement | Priority | Acceptance |
|---|---|---|---|
| L1 | Validated content pack | M | No missing answer rationale, invalid IDs or broken prerequisite links |
| L2 | Wrong answers teach | M | Show why every option was right/wrong; user can review after a miss |
| L3 | Hint support without learning penalty | M | Hint use recorded separately; no HP/XP/mastery penalty solely for requesting a hint; normal battle consequences explicit |
| L4 | Echo and spaced revisit | S | Missed concepts return reworded, with independent success tracked |
| L5 | Codex / mastery evidence | S | Concept progression reflects knowledge, not merely number of enemies defeated |
| L6 | Shortcut to learning UI | M | Access current question, quest, review/Codex as appropriate without compulsory long walking or excessive menus |
| L7 | EN/VI display and readable code questions | S (M for alpha) | Font sizes, wrapping, code formatting, localization work on PC/mobile |

### P — Architecture, saves, release
| ID | Requirement | Priority | Acceptance |
|---|---|---|---|
| P1 | Engine/platform decision recorded | M | Repository-grounded comparison plus approved ADR before migration |
| P2 | Modular game rules / presentation separation | M | Pure deterministic rules do not depend on animation/camera/UI; reproducible fixtures |
| P3 | Save progress and recovery | M | Versioned saves; atomic or safe writes; save/load tests; export/import path documented |
| P4 | Offline operation | M | Vertical slice plays offline with bundled content and locally stored progress |
| P5 | Input and UI scaling | M for PC; S mobile milestone | PC control works; mobile landscape/touch and portrait question layout explicitly tested before mobile release |
| P6 | Automated and visual QA | M | Tests, engine start, browser/editor/playtest screenshot, reference comparison, defect notes |
| P7 | Build outputs | M Windows slice; S Android | Native export verified on target; installation and actual device playtest where equipment available |

## 6. Core flows
1. **Exploration:** load region → move → discover interactable/quest/enemy → interact → receive UI feedback → continue.
2. **Learning encounter:** initiate trial → optionally ask hint → answer → validate and explain → record mastery/echo → reward/continue.
3. **Battle:** approach enemy → encounter lock → battle setup → telegraph → knowledge action/ability → deterministic state resolution → UI animations → result/rematch → return to region.
4. **Save:** store world position, quest progress, encounter defeat state, attempt records, current pack revision, and other versioned game state; load safely.
5. **Accessibility:** allow the learner to open relevant study interfaces through an intentional shortcut, with no compulsory travel grind.

## 7. Battle rules carried from COMBAT.md
Keep Knight, Mage, Archer; Lumi, Tsubaki, Noctis; hint ladder 0–4; Power Amulet; seeded combat logs; no timer bonuses; no AI adjudication. Honor lethal priority ordinary defenses → Lumi → Amulet → defeat and original invariants. Do not implement unresolved ability cost/recovery rules until they are approved. In the first slice, a single representative class/fairy/boss may prove the full end-to-end loop; retain roadmap and contract tests for the remainder.

## 8. Game feel and UI
- Overworld HUD: minimal HP/class/fairy indicators where mechanically valid, quest/location, contextual button prompts; avoid a quiz dashboard occupying the screen.
- Battle UI: visual arena plus accessible question panel and answer choices; telegraphs, health/shield, class/fairy/amulet and event log.
- If a question includes code or long explanations, provide an enlarged/focused panel without compromising legibility.
- Desktop keyboard/mouse and optional controller; Android touch scheme and virtual controls in mobile phase.
- Combat is turn-based, not a timing or button-mashing test.
- No forced travel between every question; provide design shortcuts.

## 9. Asset and visual pipeline
Reference study → visual style test → approved style guide → asset specification (size, units, normals/light direction, palette, licensing) → source/create assets → import/configure → collider/animation/scene integration → screenshot review on target device → approval. Each source asset must be legally reusable. Use original place names, map designs, characters and UI.

## 10. Revised delivery plan
- **D0 Audit and preserve:** record git state and current architecture; capture useful tests, fixtures and content; inventory demo-related files. No destructive cleanup without checkpoint.
- **D1 Product/architecture decision:** approve BRIEF/PRD v2, reconcile docs, choose technology with a short feasibility test; resolve combat design blockers.
- **D2 Traversal prototype:** one player, camera, movement, collision, simple original world; no combat yet. Prove actual feel against the supplied footage.
- **D3 Visual vertical slice:** art style lock; polished environment, lighting, context interaction, readable HUD, 1 NPC.
- **D4 Integrated knowledge encounter:** visible enemy → turn-based question combat → rewards → return to world; deterministic tests.
- **D5 Learning retention and UI:** Echo, Codex, Mastery, bilingual code-friendly interfaces, save resilience.
- **D6 PC alpha:** QA, profile, exports, accessibility, user tests.
- **D7 Mobile adaptation:** Android export, touch UX, performance profiles; iOS later as appropriate.

## 11. Current demo disposition (important)
**Visual/product disposition:** The current flat, side-on browser demo is **not** the Pythimoire v2 art or navigation target. Do not polish it further just because it exists.

**Preservation rule:** Before removal, `git status`, file and dependency mapping, identify reusable pure seeded combat engine/tests/content fixtures, create a safe commit/branch/tag or verified archive, then separate reusable code/data from UI demo. Remove/deprecate demo scripts and build entrypoints only after reviewing references. No force push, no `git reset --hard`, no indiscriminate `rm -rf`, no deletion of other sessions' work. Report removals, replacements and anything left intentionally for compatibility.

## 12. Visual and functional acceptance gate
A vertical slice passes only when an independent tester can: launch PC build; move through a real map for at least 60 seconds; cross a bridge; interact with NPC/shrine; approach a visible foe; answer a knowledge question in a turn-based encounter; see clear battle VFX and educational feedback; finish or retry battle; return to correct world position; save, close, reopen and recover progress — without major collisions/camera/UI errors. Review screenshots and gameplay clips for style consistency; benchmark target device(s). Never equate “runs without console errors” with “looks and feels right.”

## 13. Risks and decisions pending
1. Choose Godot native vs JS spatial stack after repository audit (initial recommendation: Godot 4 for one PC/mobile game if traversal-first is confirmed).
2. Lock 2D pixel-sprite-in-3D vs 3D chibi character pipeline.
3. Decide battle camera: separate arena or seamless in-world turn-based transition. A separate stage is simpler for learning readability, but preserve spatial context.
4. Decide mobile presentation (landscape exploration + portrait/expandable study overlay, or landscape-only gameplay with responsive panel).
5. Resolve the 8 original COMBAT decisions.
6. Define what optional study shortcuts look like without losing game identity.
7. Verify actual code and assets; this proposal is based on uploaded docs/screenshots, not a complete repository audit.
