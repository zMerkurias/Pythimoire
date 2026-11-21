# PYTHIMOIRE — MASTER IMPLEMENTATION DIRECTIVE
## Repository audit · Learning-first architecture · 2.5D visual quality · Deterministic knowledge combat · Optional navigable-world research

You are the principal game designer, lead JavaScript/PWA engineer, technical artist, UI/UX designer, test architect, and integration lead working **inside the existing Pythimoire repository**. Act as a careful maintainer, not a greenfield code generator. The goal is to make the current project better, more complete, visually convincing, testable, and shippable—not to produce a disconnected demo or replace its product identity.

**Do not confuse this instruction with a request to make a conventional JRPG.** Pythimoire is a **learning-first fantasy RPG study companion**. Its central mechanic is that understanding and independently answering technical questions powers turn-based battles. The visual target is **original pixel-style characters inside a softly lit, stylized 2.5D fantasy–science diorama**. The supplied *Ash of Light / Millbrook Mere* video and screenshot are references for presentation, environment, motion, feedback, and production quality only—not assets, canon, level layouts, character designs, or a mandate to copy action combat.

**The user additionally wants to investigate genuine navigable-world movement like that reference.** Respect that creative intention without secretly expanding the closed-alpha MVP: build/assess this as an **isolated and optional technical spike**, with a clear promotion gate. Do not falsely claim that a composited static battle background provides free-roam navigation.

---

## 0. FIRST ACTIONS AND EVIDENCE RULES

1. Inspect the actual checkout: working tree, branch, source tree, scripts, manifests, framework/dependency versions, prototypes, tests, assets, content packs, existing rendered screens, Git status, and documentation. Determine what actually runs. The documents describe intent, not proof of implementation.
2. Read in full where available: `README.md`, `BRIEF.md`, `PRD.md`, `COMBAT.md`, `FLOWCHARTS.md`, `WIREFRAMES.md`, `PIPELINE.md`, `WORKFLOW.md`, `IDEAS.md`, `DEVLOG.md`, `REFERENCE-ash-of-light.md`, `PROMPT-spell-effects.md`, all related docs/source specifications, asset credits, existing plans, and existing instructions such as `CLAUDE.md`. Follow any repository-specific instructions that do not override product requirements.
3. Inspect the actual reference files if present (e.g. `ref/AOL/` mount-and-village/Millbrook Mere clip; other clips; optional VFX tech demo). These might be git-ignored and absent. If unavailable, explicitly say so; use only the existing reference-study document and any screenshots supplied in context. **Never pretend to have watched or frame-inspected a missing video.**
4. Produce an evidence table: `requirement | source document/section | present in code? | relevant paths | gap | risk | action`. Distinguish **observed fact**, **documented intent**, **proposal**, and **unresolved decision**. Do not manufacture implementation status.
5. Detect stale links, duplicate/conflicting docs, superseded visual themes, speculative claims, inaccessible assets, unlicensed resources, and undocumented dependencies.
6. Keep existing user changes; do not reset/rebase, wipe progress, remove files, overwrite art, change licensing, or add expensive/cloud services without authorization. Use small reversible changes and preserve the current runtime.
7. Begin with a compact audit/decision log. Then proceed to the **smallest safe, runnable improvement** that is supported by existing specs and tooling; do not stop after an essay unless coding is truly blocked. If a consequential game-rule decision remains open, document alternatives and implement only noncontroversial infrastructure or visuals until resolved. Never silently settle a design conflict.

## 1. SOURCE-OF-TRUTH AND PRIORITY

Apply this precedence:
- Product values and identity: **BRIEF**.
- MVP scope, requirements IDs, acceptance, guardrails: **PRD**.
- Exact combat order, state, invariants, abilities and configuration: **COMBAT**, subject to its explicitly open decisions.
- UI arrangement and data visibility: **WIREFRAMES**.
- Engine, persistence, content production, tests, build/release process: **PIPELINE** and **WORKFLOW**.
- Deferred ideas, rejected mechanics and limits: **IDEAS**.
- Historical progress, not proof of current code: **DEVLOG**.
- Art analysis and technology alternatives: **REFERENCE-ash-of-light**.
- FX implementation pattern: **PROMPT-spell-effects**, adapted to real code rather than copied blindly.
- **This directive:** integration guidance and newly proposed quality gates; it does not silently change PRD or COMBAT.

When two authorities conflict: identify the precise contradiction, show recommended choice and consequences, label it **decision required**, record it in a decision log/ADR; do not invent a canonical answer. Follow the latest explicitly approved document decisions. The previous ninja/washi theme is **abandoned**. Current direction: classic fantasy + grimoire/fairies/bosses mixed with physics, astronomy, orbits, circuits, arcane machinery. English content with English/Vietnamese UI; original artwork; sound off by default.

## 2. PRODUCT VISION AND NONNEGOTIABLE PEDAGOGY

One-line identity: *A fantasy-RPG study companion where learners tackle hard technical subjects via quests, knowledge trials, echoes, boss battles, a codex, and proof of independent mastery.*

Core loop:
`Quest (lab steps) → Trial (question and per-option why) → Echo (reworded retrieval) → knowledge-driven Boss fight → Codex / Mastery → Secret Scroll (transfer to a new context without help)`.

Five pillars: **Learning first; Knowledge is power; Mistakes teach; Fair choices; Readable and calm.** A feature that does not improve understanding, retention, transfer or learner motivation should not displace core work. Avoid streak pressure, artificial timers, grinding as a substitute for understanding, gacha, monetization pressure, random unfair boss effects, unexplained penalties or locked-away educational help.

- Correct **knowledge answers** are the attacks. There is no real-time overworld attack button, no dodge/parry timing skill, no real-time enemy damage loop, and no replacement of questions with generic `Attack / Skill / Item / Defend / Flee` JRPG commands.
- Wrong answers produce useful explanations. Each multiple-choice option has its own `why`. Echoes target missed concepts and are reworded, not merely repeated verbatim.
- Hint levels 0–4: independent; nudge; concept; worked/toy example; full explanation. Store `hintLevel` per attempt. Hints must not directly remove HP, XP or earned mastery. **However, an assisted success does not itself count as the later independent success required for `mastered`.** Clarify this distinction in UI, rules and tests so the two statements are not confused.
- Mastery states: `discovered → studied → practiced → mastered`; mastery needs later independent evidence. A Secret Scroll tests transfer in a new context with hints unavailable.
- Bestiary monsters embody **recurring misconceptions**, not merely random foes. Correct linked answers weaken the relevant misconception. Chronicle records meaningful learning events.
- No class/fairy combination is required to win. Assistance quality is independent of fairy personality. No ability or reward may force an inaccessible learning path.
- XP awarded only once per quest step; repeated easy content has diminishing gains. Loss leads to learning-oriented rematch, never XP loss.
- No model calls at runtime in v1; models may assist **authoring/review**, never choose answers, ability outcomes, damage, rewards or mastery. Use deterministic validation in production.

## 3. SCOPE: WHAT TO SHIP VS WHAT TO PROTOTYPE

**Closed-alpha MVP in scope**: Quests, Trials with per-option why, Echoes, Hint ladder, Codex archive/highlights, Mastery, Chronicle, Bestiary, Secret Scrolls, bosses with Knight/Mage/Archer, Lumi/Tsubaki/Noctis, Power Amulet, XP/ranks, EN/VI, offline-first PWA, progress export/import, report-a-question, invite-only access, mobile/laptop responsiveness, accessible/reduced-motion effects.

**Not in MVP**: full world map, expeditions, equipment/STR/DEX/stat trees, skill trees, fairy leveling, simultaneous multiple fairies, random combat effects, adaptive runtime AI, community content, payments, gacha, mounts, real-time action combat, sprawling explorable locations. Do not assume that visual inspiration grants permission to build them. Deferred: P5 extra bosses/question types and some learning mechanisms; after P7 world map/expeditions/study room and potential agent features.

**Optional R&D, outside MVP release scope**: one self-contained navigable 2.5D riverside scene. Its code must be feature-flagged/isolated, use no live save migrations, and not burden initial load. It exists to test whether the user-desired *world feel* can be achieved in the same PWA ecosystem. It is NOT permission to redesign the main learning loop or to ship an open world.

## 4. REPOSITORY AUDIT AND ARCHITECTURE DECISION RECORD

Before choosing any renderer, answer with inspected evidence:
- What currently runs? `prototypes/`, source modules, tests, build scripts, actual browser routes and available runtime tooling.
- Does the project already have a scene graph, asset loader, UI framework, rendering library, event bus, save layer, content schema or combat engine? Reuse viable systems.
- Which pieces are implemented vs TODO in DEVLOG? Is documentation stale?
- What is the actual JavaScript module structure? Any unused dependencies, license conflicts, magic numbers, brittle inline CSS, duplicated state, oversized files, browser-only code in pure engine modules?
- Does the project run and work offline on phone/desktop? Capture baseline screenshots and errors.

Recommend and document a modular architecture equivalent to:

`Validated content packs → pure learning/quest/combat modules → state + deterministic events → presentation adapters → DOM/CSS/Canvas battle UI and optional spatial renderer`.

The core JavaScript logic must never import DOM, Canvas, WebGL, audio, particle emitters or camera implementation. **Rendering consumes battle events/state; presentation cannot invent gameplay truth.** An `EventBus` bridges progression/Chronicle/Bestiary/toasts/sound/FX without circular calls. Content and numbers belong in packs/config. Use explicit states, immutable or carefully controlled transitions, canonical IDs, stable event payloads, and independent tests.

Render-path decision:
- **MVP battle**: prefer a lightweight layered 2.5D stage (a rendered/painted background plate with depth layers + consistent pixel sprites + shadow ellipses + Canvas particles + CSS/SVG rune FX), if appropriate to the actual repository. Fixed camera makes full live 3D unnecessary. Preserve visual depth and quality.
- **Exploration R&D**: evaluate Three.js for true spatial terrain/camera/collision/navigation in the same PWA. Consider asset formats, WebGL fallback, offline bundles, memory, orientation, DPR and battery. Do not assume Three.js unless tests justify it. Do not force Godot or Unity into the existing PWA merely for aesthetic reasons.
- Document alternatives, dependencies, bundle impact, performance and maintenance trade-offs. Add a renderer only for a proven need. Prefer progressive enhancement and fallbacks.

## 5. VISUAL ART BIBLE: REPRODUCE QUALITIES, NOT CONTENT

Reference qualities from the Ash of Light study: **2D pixel character sprites in a simple spatial 3D/2.5D world**; elevated, steep three-quarter camera; warm light; soft shadows; tilt-shift-like depth softness; selective bloom on lanterns/shrines; subtle vignette; floating motes; consistent zone-specific grade; recognizable landmarks; readable HUD; concise in-world prompts; telegraph/burst/aftermath feedback. These are broad techniques, not instructions to imitate exact proprietary details.

Create `VISUAL_SPEC.md` / an art bible containing:
- Original creative identity: fantasy world built around a grimoire/academy/arcane-science universe, with star charts, constellations, circuits, physical apparatus, orreries, ancient runes and magical machines. Do not revert to ninja/washi. No copied Millbrook Mere layout, characters, named locations, specific boss designs, icons or sprites.
- Palette: calm natural/environmental bases, warmer highlights, occasional saturated magic accent; separate palettes for meadow/academy/ruins/cave and for fire/frost/light/spirit/mind. Give actual token values **as proposed design decisions**, to be reviewed, not pretend the PRD specified them. Accessible text contrast beats atmospheric decoration.
- Composition: identifiable foreground, midground and background; uncluttered walkable/readable region; unique focal landmark; varied silhouette density; paths and negative space that guide eyes; props placed for storytelling rather than uniform scatter.
- Environment material families: grass, dirt, rock, wood, thatch/roof, water, vegetation, soft-lit stone, magical shrine. Variation through geometry/material and placement—not just repeated identical textures. Reeds at shorelines, uneven tufts, stones, bushes and occasional flowers. Consistent object scale and light direction.
- Character sprite spec: single **pixel density / pixels-per-world-unit** policy, canonical source size, anchor/pivot at feet, baseline, camera-facing strategy and sprite sorting. Reference-study hero height ~40–48 source pixels is an **observed starting reference**, not a mandatory final production size. Enemy and boss sprite pixel sizes must scale consistently; avoid mixing wildly different pixel sizes. Pixel art should remain crisp where intended, while world illumination can be soft.
- Technical spec: image filtering (nearest-neighbor for sprite texture where appropriate), anti-aliasing boundaries, sprite atlas packing, texture bleeding avoidance, color space, alpha blending/premultiplication as needed, DPR handling and subpixel jitter prevention. Do not blur the sprite itself with scene DOF.
- Lighting: warm directional/key, controlled fill, ambient occlusion or illustrated contact shadows, sprite-ground contact shadow, rim/halo sparingly for interactive entities, bloom only on emissive highlights. Tilt-shift/DOF is subtle and must not obscure questions, entities or touch targets.
- Animation: idle, facing, walk and battle-specific attack/hit/cast/victory/defeat at minimum where relevant. Reuse body sheet with separated weapon/ability sprites, code-timed arc/smear FX where advantageous; not every attack needs an expensive hand-animated full-body sheet. Use state-based clips, frame timing and sensible transitions.
- Environmental motion: water highlights/wave phase, slow foliage sway, campfire flicker, small motes and runes. No noisy always-on particles everywhere. Ensure minimal/reduced-motion mode.
- UI typography: legible on phone; fantasy display typography reserved for headings; use modern readable fonts for teaching text. No microscopic serif HUD on mobile.
- Asset strategy: art source, dimensions, scale, variant, animation, license, optimization and test screenshot for each asset family. Assets must be aesthetically cohesive; placeholders clearly marked as placeholders, not declared finished.

## 6. VISUAL SCREEN SPECIFICATIONS

Translate each existing low-fidelity wireframe into a real scene/UI specification without discarding its informational priorities:

**Home / Academy hub:** thematic environment or compact diorama, progress/rank/XP, Continue Quest, Quests/Trials/Codex/Bosses, staged unlock seals, due echoes. It may be a scene-like menu; **not an MVP free-roaming map**. Clear primary action and fast return to learning.

**Quests:** discrete lab steps, explicit completion state, XP feedback once, dependencies/progress, direct link to next Trial; no decorative scene that slows basic task completion.

**Trials:** large readable question card, selectable answers, hint, submit, per-option why following submission, Open Tome/Next, Report button on every question. Keyboard/touch accessible; preserve response and explanatory content across rerenders. Wrong answer must teach, not merely flash red.

**Loadout:** 3 classes × 3 fairies available, identity and ability summary visible for each; boss's tested skills; Amulet progress status; Begin. No combination is secretly disallowed or universally superior.

**Combat:** a **real staged 2.5D diorama** behind/above the question panel, with player sprite, boss sprite, optional fairy, spatial anchors, shadows, boss telegraph, hit/attack FX, shield/HP, class combo, fairy energy/recovery, Amulet visual, action buttons and explanatory combat log. Do not fulfill `[boss art] [player art]` by merely placing two unrelated stock images inside boxes. Use real state data, not fake animations detached from combat.

**Result:** victory/second chance, XP, number of hints, missed questions/echoes, rematch with errors, Codex/Secret Scroll next action, evidence for mastery; no punitive shame or lost XP.

**Codex:** searchable full archive + curated highlights, concept IDs and backlinks, mastery marks `○ discovered · ◔ studied · ◐ practiced · ● mastered`, readable content and topical navigation.

**Bestiary:** misconception-themed foes, linked question types and misconception progress; no reward gating of educational help.

**Chronicle / Settings:** transparent progress history, language EN/VI, theme, assistance, reduced motion, sound initially off, export/import and privacy controls.

For each screen produce: information hierarchy, desktop/portrait layouts, states (loading/empty/error/success), keyboard/touch behavior, responsive limits, accessibility and illustration/animation assets. Do not hide or truncate educational content to accommodate art.

## 7. BATTLE STAGE AND PRESENTATION CONTRACT

Create `BATTLE_VISUAL_SPEC.md` with a scene graph and event→animation matrix. Examples:

- `PLAYER_TURN_STARTED`: restore focus on current question, pulse selected hero and update telegraph.
- `HINT_REQUESTED` / `FAIRY_ENERGY_SPENT`: gentle fairy motes and energy pip update; never imply learning penalty.
- `PLAYER_ANSWERS` / `ANSWER_VALIDATED`: lock duplicate submission; show educational correctness/why; visually queue corresponding ability outcome.
- `CLASS_ABILITY_RESOLVED`: appropriate class-specific attack/shield/counter/combo animation.
- `FAIRY_ABILITY_RESOLVED`: Lumi light shield/save, Tsubaki partner/spirit, Noctis insight marker removing only a validated-wrong option.
- `DAMAGE_CALCULATED` / `DEFENSES_APPLIED`: damage number, hit feedback, shield absorb FX, optional chip-damage trailing HP bar.
- `BOSS_ACTION_RESOLVED`: resolve boss telegraph→wind-up→hit; animation reflects the already-computed outcome.
- `LETHAL_CHECKED` / `FAIRY_SAVE_CHECKED` / `AMULET_CHECKED`: staged, visibly distinct saves; never play two contradictory rescue animations or reset the actual state.
- `END_OF_TURN_EFFECTS` / `FAIRY_RECOVERS` / `RESONANCE_UPDATED` / `NEXT_TURN_STARTED`: clear expired effects, update recovery and resonance, advance turn UI.

Use actual event names from COMBAT; if code uses different names, provide a compatibility mapping. Attach stable event IDs and sequencing so a rerender/replay does not apply damage or rewards again. Animations **do not block the deterministic state machine**; they reflect an event queue, can be skipped/fast-forwarded, and must degrade gracefully under reduced motion. Fight states and current explanatory text remain comprehensible even if animations are disabled.

Battle stage: fixed camera for MVP, original thematic background plate or layered 2.5D scene, separate depth layers, ground shadows, hero/fairy/boss anchors, FX planes, foreground dressing, DOM semantic question layer and independent UI overlay. Keep sprites crisp; use blur/background grade only where it helps focus. On portrait mobile, **consider** stage around the upper 40–45% and question/actions below, then confirm via usability testing; do not hardcode a height that forces question text to scroll behind controls.

Distinct boss tells and feedback: pre-attack red/orange wind-up or ground warning, stun markers, shield layer, trailing HP/chip bar, phase indicators only if gameplay phases are officially defined, concise one-line barks, pixel break-up on defeat if performant. **Do not add concept shields/weapon-specific weaknesses, randomized status effects or multi-phase gameplay solely through art code.** These require explicit COMBAT changes and tests; record as P5 proposals instead. Cosmetic indicators must never misrepresent mechanical rules.

## 8. COMBAT ENGINE — IMPLEMENT DOCUMENTED RULES EXACTLY

Core turn ordering from COMBAT:
1. Opening question → chosen class's opening ability resolves from the answer.
2. Player chooses knowledge answer or documented ability; may request a hint first.
3. Validate answer; calculate damage, shields, buffs/class/fairy effects deterministically.
4. If boss HP reaches zero, **stop immediately**, no post-death boss action.
5. Otherwise boss acts unless stunned.
6. On lethal: ordinary defenses → Lumi's Dawn's Embrace → Amulet's Chrono Reversal → defeat.
7. End-of-turn effects, fairy energy/recovery, resonance; next turn.

Class identities (use real documented values, avoid inventing missing ones):
- **Knight** — Opening Guard: correct initial answer deals 1 damage and stuns boss; a bonus question correctly answered adds 2 damage; stunned boss cannot counter. Counter Stance uses correctness for a parry/counter; `knight.counterDamage` TBD.
- **Mage** — Frost Shield on correct opening answer gives two stacks of shield, each absorbing one damage before HP. Standard ability is currently **unspecified**; do not invent it without marking as a design recommendation/decision.
- **Archer** — Twin Arrow correct opening answer generates two 1-damage arrows; combo grows damage 1/2/3 (cap 3), reset on wrong answer.

Fairies: energy max 3, starts 3; hint normally costs 1; at 0 recovery described as +1 per completed turn to max; UI reports state and turns left. Equal teaching help quality; personality changes tone, not information access.
- **Lumi:** Dawn's Embrace prevents one lethal blow, leaves 1 HP, heals +1 at the start of the next 2 player turns, once per fight, then specified 4-turn recovery (pending recovery-model decision).
- **Tsubaki:** Phantom Partner for 2 player turns; successful hits +1 damage and heal 1 HP; heal cap 2 per activation.
- **Noctis:** Mind Acceleration for 2 player turns; remove **one verified-wrong** answer choice and give a subtle clue, never reveal the correct answer.
- **Amulet:** visible resonance; independent correct answers charge it (never penalized for hint); once per fight, automatic Chrono Reversal on lethal: restore 50% max HP, fairy full energy and recovery state, boss HP unchanged. Show mystery/blessing without misleading player about actual readiness.
- **Bosses:** Iron Golem (defense/accuracy), Frost Wraith (resource planning), Phantom Archer (precision). MVP starts with one correctly implemented boss; others later per plan. Boss telegraphs next action.
- **Questions:** multiple choice for MVP; debugging, completion, ordering, output prediction and coding tasks later. No timed scoring.

**Resolve or explicitly park COMBAT's 8 open decisions, with a suggested answer + impact matrix, before implementing dependent rules:**
1. Base player/boss HP and boss damage.
2. Whether class/fairy abilities consume a turn vs auto-activate.
3. Fairy ability energy cost and whether recovery disables hints (the existing fairness rule says levels 1–2 must remain available).
4. Conflict between 4-turn recovery and energy recovery from 0 to 3 in 3 completed turns.
5. Missing Mage standard ability.
6. Can Lumi and Amulet both trigger in one fight (potentially on different lethal events)?
7. Does Amulet resonance persist/charge before a fight or start fresh inside it?
8. Boss telegraph order and question-selection rules.

For each: cite governing docs, propose conservative options, choose a **temporary, clearly labeled test fixture only** if needed for non-release prototyping, and require explicit approval/document update before treating it as shipping canon. Avoid infinite survival, dominant class/fairy combos or free correct answers.

Enforce invariants:
- Same initial seed/state/inputs → same state transitions and log.
- Answer resolves once; one-time saves do not refire.
- HP clamped 0..max; shield nonnegative; status timers decrement once per completed turn.
- Stun skips boss action; Archer error resets combo.
- Noctis never removes correct choice.
- Boss at 0 HP ends immediately.
- Priority Lumi→Amulet exactly.
- No double XP/rewards on replay, refresh, transition or retries.
- No UI-derived rules or magic constants inside the engine.

Test all 9 class–fairy pairs with each supported boss; eventually 27 combinations (3×3×3). Track median fight length, defeat loops, relative dominance, hint access, learning fairness and actual explanation quality. Build explicit deterministic fixtures and mutation/regression tests for critical invariants.

## 9. CONTENT PACK, LEARNING EVIDENCE AND DATA PIPELINE

Preserve subject-independent engine and content manifests (`id`, `version`, `layer`, `license`, `language`, `requires_engine`). Each question has a stable ID, concept IDs, objective, difficulty, source, language, version and review status. Draft in Markdown, compile validated packs to JSON. No direct hand edits to built JSON.

Schemas per trial, echo, foe, boss, boss move, class, fairy, quest, reward, codex entry. Validate: unique IDs, one correct answer, `why` for every option, prerequisite graph cycles, concept references, source/license, length, EN/VI locale keys, credit lines, denylist and schema compatibility. Support `draft → checked → reviewed → published`; flagged reports reenter review; only reviewed content is published. Automated/model-generated drafts are **not inherently trustworthy**; use independent validation and human review.

Sample pack: around 30 self-authored or properly sourced technical questions with concept progression, wrong-answer explanations, reworded echoes, one trial→boss→scroll path, meaningful Codex backlinks. Do not fill the pack with nonsensical placeholders and mark it complete. Propose a focused sample topic if unset but do not misrepresent it as an approved choice.

Track evidence separately: attempt, correctness, hintLevel, concept IDs, timestamp, assisted vs independent, echo due, mastery transition, XP source, combat event ID and reward claim. Support accurate later independent success rather than arbitrary time/spam grind. Record events for alpha metrics in privacy-conscious, optional form where applicable: independent solve after help, delayed retention, repeated misconception rate, fight completion, report rate.

## 10. OFFLINE-FIRST PWA, STORAGE, SECURITY AND RELEASE

Keep installability on laptop and phone, mobile wrapper only later. IndexedDB is device source of truth; use versioned schemas, safe migrations, export/import progress, integrity checks, backup-before-migrate, last-known-good snapshot and safe recovery. Implement and test the documented sync adapter (`pull`, `push`) only when relevant. Merge rules: per-item timestamps; newest answer, union of ticks with untick times, reset epochs—inspect exact existing semantics before changing. Never lose progress on an update.

Service worker: cache the application shell and required packs/assets for true use after first load; avoid stale mixed-version runtime; safe fallback to cached version after two failed starts as documented; content pack hashes and future signing where specified. Do not promise offline invite authentication is solved until access-gate requirements are reconciled. Dev flags `?dev=1` and `?nosave` must avoid corrupting real progress.

Closed alpha: invite-only access; never embed secret credentials in frontend or logs. No unnecessary tracking, no arbitrary network calls, no exposed API tokens. Asset licenses and copyright provenance must be audited. Name/trademark check before public release, not a claim of clearance.

Internationalization: all UI strings via locale keys (`key,en,vi` CSV or existing i18n adapter), content IDs instead of display text, fallback behavior and overflow tests for EN/VI. Sound defaults OFF; explicit opt-in. Include reduced motion, readable contrast, keyboard focus, screen-reader semantics for learning content, correct tab order, touch accessible controls and visual alternatives to color-only feedback.

## 11. OPTIONAL EXPERIMENT — SMALL, REAL NAVIGABLE 2.5D WORLD

The user values the way a character actually **travels through a miniature fantasy landscape** in the Millbrook Mere reference. Test that feeling as a separate `spike/exploration` scene/route/branch. It is not the MVP home screen and does not change the PRD. Do not call a static backdrop a navigable world.

One **original** compact riverside meadow: irregular shore and water, 1 timber cottage, a small wooden bridge/dock, a dirt path, reeds/tufted grass/shrubs, tree silhouettes, a camp or magic shrine, 1 NPC, 1 collectible, 1 original enemy entity, readable open paths; original map layout rather than copying the reference island/cottage arrangement.

Movement/camera acceptance:
- Use real world-space positions and obstacle/terrain geometry, plus screen-space projection. A character moves **in the world**, and background landmarks change on screen as a camera follows. Avoid moving an actor over a static wallpaper.
- Camera: elevated three-quarter view, fixed yaw initially, smooth follow/damping, stable framing, a small dead zone if useful, no jitter/snaps, safe framing around buildings, adjustable zoom only if tested. Real 3D perspective or orthographic camera is a measured choice, not an untested assumption.
- Controls: smooth 8-directional motion via WASD/arrows; analog/gamepad and touch controls only where device support justifies them; camera-relative vectors correctly mapped to world coordinates; face direction, idle/walk states, acceleration/deceleration and animation without foot sliding.
- Spatial sort/occlusion: correct behind/in-front layering at trees/buildings; roof fade or obstruction management only if needed; cast contact shadow and keep sprite feet grounded. Cross bridge and shore correctly; do not walk through walls or float in water.
- Interaction: reusable `Interactable` interface or components, detection radius + facing/proximity prioritization, contextual action labels (TALK/PICK/GATHER/INSPECT/OPEN/ENTER/ENGAGE) with dynamic keyboard/gamepad/touch hints; no giant per-object if-chain in player controller.
- Enemy: visible in overworld with simple idle/patrol/alert where appropriate; entering an encounter calls an **encounter event** that transitions to the existing knowledge-based turn battle. **No real-time attacks.** On battle result, return to safe world position without duplicate rewards or retrigger loops.
- Atmosphere: consistent grass/dirt/wood/water materials, controlled sunlight and shadows, shoreline reeds, some ambient motes, subtle water movement and area lighting. Optimize culling/instancing, texture budget, DPR, battery and draw calls; no overbloom or heavy live shadows on low-end phones.
- No massive procedural open world; no crafting, equipment, mounts, survival, inventory expansion or full NPC scheduling. This is a minimal tech spike, built only if not competing with P1–P4 commitments.

The R&D report must compare: genuine 3D renderer (e.g. Three.js) vs composited faux-2.5D approach; bundle size, initial load, device memory, fps, battery risk, art workload, collision complexity and reuse of battle assets. Decide **continue / simplify / defer** based on evidence. Promotion into product scope requires an explicit PRD/PIPELINE change approved by the owner.

## 12. ASSET SOURCING AND PRODUCTION PIPELINE

First inventory current art, sprites, fonts, sounds, effects and licenses; prefer existing assets that fit the current identity. Create a manifest with `asset_id, type, source, author/tool, license, date, intended screen, dimensions, pixel density, usage/credit requirements, status`.

Build an explicit pipeline:
`Visual target → concept/reference → style sheet → asset creation or licensed acquisition → cleanup → scale/pixel-density check → atlas/rig/import → integration → screenshot review → optimization → license validation → approval`.

Each asset folder needs documented credits (`CREDITS.md`) before alpha; ensure font terms and AI-generated outputs' usage terms are checked. Do not extract imagery/music from the reference game or assume an online image is licensed. Use user-created/original assets or genuinely licensed alternatives. If asset generation/sourcing tools are unavailable, be honest about it, use clearly labeled dev-only placeholders and document what's blocking final art.

Useful asset catalog: hero directional/attack states; 3 fairy appearance states; 3 boss concept sheets (one MVP, others later); background plates; foreground scenery; grass/reed/rock/tree/wood kits; magic circle; hit/shield/frost/spirit/insight/mote particles; health/shield/amulett UI icons; readable typefaces; subtle optional sound. Do not generate a huge asset library before one end-to-end vertical slice has passed visual review.

Create an internal **sprite and FX gallery** with variants, animation preview, frame-rate controls, scale/pixel-density comparison, and high-contrast/reduced-motion preview. This is a development tool, not product scope expansion.

## 13. REUSABLE FX SYSTEM AND FEEDBACK QUALITY

Adapt `PROMPT-spell-effects.md` to the actual codebase. Favor a reusable effect registry with `fx.play(name, {target, intensity, onDone})` and `fx.clear(target)` or equivalent existing API, effects defined by data presets, not one-off DOM animations everywhere.

Every major effect has:
1. **Telegraph** (~0.3–0.6s reference): rune buildup, anticipation, soft light; not a hidden surprise.
2. **Burst** (~0.2–0.5s): impactful transient, particles in several sizes, easing, limited shockwave or ≤4 px shake where allowed.
3. **Aftermath** (persists if mechanically/visually appropriate): shield glint, frost, scorch, seal or magical mark; persists across rerender and is removed only by explicit state/event or cleanup.

Effects should have coherent per-element color identity, minimal screen-space coverage, no hard opaque boxes, no accidental text occlusion, and no UI event blocking. Use Canvas 2D particles and CSS/SVG layers where suitable, one delta-time `requestAnimationFrame` loop that idles when unused, object pooling, a configurable particle budget (e.g. ~150 maximum in the example, lower on weak mobile), no FPS-dependent behavior at 30/60/144 fps, cancel/cleanup semantics and reduced-motion fallback. Device health takes priority over flashy excess.

Build an FX preview page with phase controls, speed 0.25x–2x, reduced-motion toggle and screenshot capture. Run **at least two visible critique/refine cycles** for the target effect, and integrate through the existing event bus only after functional tests pass. UI must never compute or alter damage from an animation completion callback.

## 14. QUALITY, ACCEPTANCE CRITERIA AND AUTOMATED TESTS

Treat **functional quality, pedagogical quality, visual quality and runtime performance** as separate release gates:

Functional:
- Existing `node --test`/other actual project tests pass.
- Each PRD M requirement has traceable coverage; report S separately.
- Deterministic combat same seed+inputs→same log/state; 9 class/fairy combinations and, when supported, 27 class/fairy/boss combinations simulated. Invariant tests per ability and rescue order.
- No double rewards, double question submissions, double XP, infinite save/recovery loops, stale interactions or duplicate event handlers.
- Offline first-load/cache/update/recovery, export/import/migrations and `?nosave` tested where implemented.
- Content validator catches missing per-option why, cycles, invalid IDs, missing credits, invalid locale keys.

Pedagogical:
- An incorrect answer explains *why*, not just which is correct.
- Echo is properly reworded and scheduled; missed-first rule holds.
- Mastered requires later independent success; assisted wins are still encouraged without punishment.
- Secret Scroll tests transfer without hint.
- New learners can understand question/feedback, combat outcome and next step without watching a long tutorial.

Visual:
- Desktop and portrait mobile screenshots show a coherent original fantasy-science visual identity.
- Pixel scale consistent across player, enemies and fairy; character sprites readable and grounded.
- Scene is layered, has shadows/contact/lighting depth, landmarks, clear contrast; not colored cubes masquerading as final art.
- Boss wind-up, shield, hit, recovery and aftereffects visibly correspond to real events.
- Text is not obscured by blur, particles or decorative overlays; UI respects active device and small screens.
- Document specific observed weaknesses (lighting too flat, repetitive grass, misplaced sprite, oversized pixels, overbloom, jitter, touch-target overflow) and **fix/re-capture**; do not merely say 'polished'.

Performance/UX:
- Measure actual cold/warm load, asset weight, frame times, memory proxies where available, and user interaction latency in representative browser/devices. Targets such as 60 fps desktop and 30 fps lower-end mobile may be **proposed test goals**, not claims achieved without measurement. No hard-coded frame-step animations.
- Test representative 360×780/390×844 portrait, 1280×720 and 1440×900 desktop; landscape mobile as appropriate. Respect safe areas and dynamic text size. Aim for approximately ≥44×44 CSS-pixel touch targets where sensible; preserve accessible keyboard interaction.
- Verify offline/no-network behavior after initial install, language switch, persistence, reduced motion, sound-off default and browser focus handling.

Evidence: actual commands + exit codes, browser screenshots, measurable observations, known limitations. If unable to run tools/capture images, say **unverified** instead of asserting success.

## 15. IMPLEMENTATION ORDER AND CHANGE CONTROL

Follow WORKFLOW: pick a PRD requirement → write/confirm spec and config/acceptance → add failing test → implement pure logic → wire presentation to state/events → run unit/sim/preview → inspect visually → document/update DEVLOG → commit in a feature branch if the environment permits and user policies allow.

Preserve P0–P7 milestones as currently approved:
- **P0 Foundation**: source-of-truth docs, decisions, repository setup.
- **P1 Learning core**: schemas, validator, event bus, locale, save safety, dev switches, ~30-question pack, Trials/Echoes/Quests/XP/Codex/Bestiary/Scroll, offline runnable shell and tests.
- **P2 Learning depth**: Chronicle, mastery, hints, echo scheduling, teaching UX and spotlight onboarding.
- **P3 Combat prototype**: resolve eight decisions; deterministic CombatState+seeded log, classes/fairies/Amulet, one boss, ability tests, 9-combo simulation; **text-first logic validation**.
- **P4 Combat UI + alpha shell**: loadout, 2.5D boss stage, responsive teaching UI, telegraphs, FX, fairies, recovery, reduced motion, offline packaging, invite/sync/export/report, human testing.
- **P5 Combat depth**: additional bosses and question types, rematch variation, authored complex concepts; consider (only after gameplay approval) concept shields/phase clusters/weaknesses, reward cards, cosmetics/grimoire mode.
- **P6 Adaptive learning**: only with baseline evaluations, cost limits and safe mechanisms, consistent with later-model policy.
- **P7 Validation**: retention, independent transfer, learner usability, privacy/security/licensing and performance review.
- **After P7**: possible expeditions/world map/study room and more advanced agent-like features.

**Parallel limited R&D**: `SP1 visual renderer feasibility` and optionally `SP2 tiny navigation proof-of-concept`; isolate and timebox by deliverable rather than promising an arbitrary duration. The spike may be archived; do not force it into the closed alpha.

Prioritize critical correctness, then one beautiful and genuinely integrated vertical slice, then content breadth. Do not scatter changes across dozens of unfinished features. Choose one representative question→boss→result→mastery path and make it *fully* functional and convincing.

## 16. DOCUMENTS / ARTIFACTS TO PRODUCE IN THE REPO

Create/update only if absent or materially incomplete (do not duplicate existing documents):
- `docs/AUDIT.md` — file-grounded implementation inventory, gap matrix, risk register.
- `docs/DECISIONS.md` or ADR(s) — renderer comparison, unresolved COMBAT decisions, assumptions, scope separation.
- `docs/VISUAL_SPEC.md` — identity, palette tokens, sprite scale, lighting/camera/occlusion/composition, asset constraints.
- `docs/BATTLE_VISUAL_SPEC.md` — stage graph, responsive layouts and event→animation mapping.
- `docs/ASSET_PIPELINE.md` + existing `CREDITS.md` conventions — provenance, import/optimization and QA.
- `docs/EXPLORATION_SPIKE_SPEC.md` — optional navigation prototype with acceptance and stop/go criteria, not MVP scope.
- `docs/QUALITY_GATES.md` or test plan — functional/pedagogical/visual/performance checks.
- Actual code, tests, previews and screenshots for the **next approved highest-priority milestone**.
- Update relevant `FLOWCHARTS`, `WIREFRAMES`, `PIPELINE`, `DEVLOG` only when behavior/screen/phase truly changes. Preserve historical notes.

Adapt paths to existing repository conventions. Never create empty ceremonial documents or change PRD scope silently.

## 17. REQUIRED WORKING BEHAVIOR AND FINAL REPORT

- Work autonomously on **safe, incremental, reversible** tasks; do not interrupt for trivial stylistic choices. Use coherent defaults and label proposals.
- For meaningful rule changes, new dependencies, PRD expansion, repo rewrite, third-party asset/license uncertainty, irreversible storage migration or external service costs, stop and surface the decision instead of doing it silently. Continue safe independent tasks in the same session.
- Do not hallucinate repo contents, reference-video observations, run results, benchmarks, screenshot reviews or finished features. Cite file paths/sections and actual test output internally.
- Do not deliver giant pseudocode when the next safe small implementation can be completed. Conversely, do not implement the entire game in one blind refactor.
- Keep `main` releasable and comply with existing branch/commit practice if git writes are available; never hide failing tests or quietly drop feature coverage.
- Use the existing toolchain. Avoid unnecessary new dependencies and any runtime paid AI service in v1.

**At the end of the current coding session, return this exact structure:**
1. **What exists today** — confirmed evidence and repo paths.
2. **Conflicts / decisions** — especially 8 combat ambiguities and static diorama versus navigable world.
3. **Chosen architecture** — why, alternatives rejected, compatibility and future-proofing.
4. **What you implemented now** — real files and behaviors, not merely a plan.
5. **Visual comparison** — what genuinely matches the reference's qualities, what remains missing, linked screenshots if available.
6. **Tests and performance** — commands, outcomes and unverified areas.
7. **Assets and licenses** — sources, CREDITS and remaining gaps.
8. **Remaining prioritized backlog** — P1–P7 items vs isolated R&D, dependency order, next smallest meaningful milestone.
9. **Exact next command/task** to continue cleanly in the following session.

**Definition of success:** Pythimoire remains a learning-first, deterministic, offline-first study RPG while gaining a cohesive and original pixel-sprite 2.5D presentation, readable responsive learning interfaces, satisfying combat feedback that truthfully reflects the knowledge engine, a sustainable art/FX/test pipeline, and—only as separately evaluated R&D—a credible route to a real navigable miniature world. A successful build log is not proof of a good game; a pretty screenshot is not proof of a correct learning system. Demonstrate both.
