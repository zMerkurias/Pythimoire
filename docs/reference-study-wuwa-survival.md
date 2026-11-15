# Reference study: WuWa Survival 2.0.2 (2026-11-15)

A static teardown of a fan-made "survivors-like" game built with heavy AI help, read to learn **how** it was built. Nothing was copied: no code, art, sound, text or data from it enters this repo. The game uses another company's characters and some ripped enemy art, so its assets are off-limits for us in any case.

## Method and limits

- Target: `ref/WuWa_Survival_Windows(2.0.2)/windows/WuWa Survival.pck` (SHA-256 `9f24a2a1…429a0`), a Godot **4.6** pack, 5,459 files, not encrypted.
- REA `open_binary` + `inspect_artifact` (inventory, all 5,460 entries hash-verified), then `extract_artifact` to a scratch folder outside the repo.
- Scripts ship as compressed GDScript tokens (`.gdc`, v101, zstd). A small decoder recovered only each script's **identifier and string-constant tables**, not source. Data resources (`.res`) were read for property names only.
- **Observed** = present in the files. **Inferred** = my reading of names and structure. Nothing was run, so runtime behaviour, tuning numbers and feel are **unknown**.

## What it is (observed)

| Part | Contents |
|---|---|
| Run game | Pick character + stage → survive a timed run against hordes → level up by picking 1 of N cards → evolve weapons → beat bosses |
| Modes | normal, endless (best time kept), fast, extreme, practice |
| Meta progression | "Circuit" upgrade tree (18 stats, costs grow, refunds allowed, nodes with `requires` parents), gold, unlocks, per-character challenges, codex of discovered evolutions |
| Village (meta hub) | Bonds with residents, daily requests board, gifts, mail letters, cooking, garden, fishing, timed expeditions, festival, gacha for residents, an ending |
| Platform | Windows; touch controls, gamepad, 4 languages (en/ko/ja/zh_CN), FPS and window options |
| Size | 186 scripts, 39 scenes, ~2,100 textures, 124 JSON manifests |

## How it was built (observed → inferred)

### 1. Everything tunable is a typed data file
Every concept has a small Resource class with exported fields, and content is instances of it: `CharacterData`, `EnemyData` (behaviour enum CHASE/CHARGE/RANGED/SPLIT/ELITE, unlock time), `BossSkillData` (9 skill types, windup, cooldown), `StageData`, `StageSpawnProfile` (phases, timed events, density curve, scaling per second), `DropTable`/`DropEntry` (weighted), `UpgradeData`, `PassiveData`, `EvolutionData` (weapon level + passive → result), `LevelRewardPool`, `MetaUpgradeData`, `ExperienceCurve`, `BalanceData`.
Inferred: an AI can add a new enemy or boss move by writing a data file, without touching logic. This is the same rule as our "data-driven engine, nothing hardcoded", and it worked at this scale (27 enemies, 18 boss skills, 11 evolutions, 18 meta nodes).

### 2. A global event bus + a few singletons
`GameEvents` holds ~25 signals (`enemy_died`, `xp_gained`, `level_up`, `upgrade_chosen`, `evolution_completed`, `boss_spawned`, `chest_opened`, `stage_cleared`, `event_toast`…). Systems such as `LootDirector`, HUD and audio listen; they do not call each other. Other singletons: `Game` (run state), `SaveManager`, `LocaleManager`, `AudioManager`, `PoolRegistry`, `PatchManager`, `Gamepad`.
Inferred: loose coupling made it safe to bolt on whole subsystems (the village is ~30 scripts) late.

### 3. Reward screen design (the part closest to our trials)
- Weighted roll of N cards from a pool, filtered by context (owned items, levels, slots, max stacks).
- Rerolls are a limited resource (charges come from meta upgrades), plus skip, random-pick and auto-pick.
- Filler card when the pool is empty, so a choice screen never dead-ends.
- "Limit break" cards after everything is maxed.
- Rarity frames (normal/advanced/rare/epic), staged open animation (dim → header → cards stagger in), sounds for open/reveal/focus/select/reroll.
- Evolution = combine two owned things that reached a level → new, stronger thing, recorded in a codex.

### 4. Difficulty is time-driven and data-driven
Enemy HP, XP value and speed scale per second of run time; phases switch enemy pools; timed events (boss at T, elite pulses, swarms, formations with warnings). Behaviours unlock at set times, so the same enemy gets harder later.

### 5. Saving and safety
`ConfigFile` save with `schema_version` and `migrate`, write to `.tmp` then rename, keep a `.bak`, "recovered_from_backup" flag, "previous progress retained" message on failure, every loaded value sanitized (`_safe_number`, `_safe_ids`, `clean_*`), `--no-save` flag for tests.

### 6. Self-updating content
`PatchManager` downloads a newer pack from a public GitHub raw URL, checks its SHA-256 and size, resumes partial downloads, and **counts failed boots**: after a set number of failed starts it drops the patch and returns to the built-in version. Note: a SHA-256 published next to the file proves integrity, not authorship (no signature was observed).

### 7. Localization as keys, not text
One CSV with a `key` column; keys follow `kind.id.name` / `kind.id.desc` / `kind.id.summary`; `t_or(key, fallback)`; format helpers; special line-break handling for Korean. Data classes expose `localized_name()` instead of raw text.

### 8. UI built in code from one AI-made kit
- UI art comes from **one PixelLab-generated source sheet**, sliced into nine-patch pieces at x1 and x3 with a `manifest.json` of sizes and nine-patch margins. Separate small packs for HUD, menu and level-up cards, each with its own manifest and a fixed base resolution.
- Only 39 scenes; most menus are built in code (`add_theme_*`, `StyleBoxFlat`). `UiKit`, `UiThemePack`, `UiFont` helpers apply the kit. One pixel font (Unifont) covers all four scripts.
- `TutorialCoach`: a spotlight overlay that cuts a hole around a target control, places a card beside it, step dots, next/skip, and `tutorials_done[id]` so each tip shows once.

Inferred: code-built UI suits an AI author (text diffs, no editor), and one source sheet keeps a consistent look across AI-generated pieces.

### 9. Asset pipeline (from shipped READMEs and CREDITS)
- Characters: one front concept image → PixelLab rotation to directions → walk/idle animations → Python import scripts write sprite sheets + `walk_manifest.json` (cell size, frames, fps per direction; left = mirrored right).
- Effects: PixelLab VFX exports with per-frame JSON (cell, frames, durations, pivot, loop); a few from MIT `pixelfx`, rendered with per-element palettes.
- Found art from OpenGameArt (CC0 and permissive) and paid packs, each mapped in a `CREDITS.txt` with source and licence.
- The author keeps a credits line per asset. Some enemies are marked as the original game's art, a licence problem that our flag #14 is meant to avoid.

### 10. Performance for crowds
Object pools behind a registry (prewarm, low-water top-up), one central physics tick for all enemies, a spatial-hash grid for neighbour queries, crowd separation. Needed for hundreds of enemies; for us, only pooling and a single update loop matter.

### 11. Developer switches
`DevTools.enabled` (debug build or flag), test mode with chosen weapons, XP multiplier, start time, spawn caps, `--release-ui`. Lets the author jump straight to the state under test.

## What Pythimoire should take (selectively adapted)

| # | Insight | How it fits Pythimoire | Phase |
|---|---|---|---|
| 1 | Typed data classes for every concept | Write the pack schema as one JSON Schema per kind (trial, echo, foe, boss, boss-move, quest, reward, codex entry, curve). The engine reads only these. Validator checks each kind. | P1 |
| 2 | Event bus | One small `events.js` emitter: `trial_answered`, `echo_due`, `foe_damaged`, `quest_step_done`, `rank_up`, `codex_discovered`, `hint_used`. Chronicle, XP, Bestiary, sound and toasts subscribe. The Chronicle becomes "log selected events", almost free. | P1 |
| 3 | Reward card screen | After a quest or boss, offer 3 cards, but for **learning** choices, not stats: "echo the trial you missed", "secret scroll on this topic", "read the Tome page", "+ hint charge". Weighted by what the learner needs (missed echoes weigh more). Filler card so it never dead-ends. Rerolls limited, earned by independent wins. | P2–P4 |
| 4 | Evolution recipe | "Concept fusion": master concept A to level N + concept B → unlocks a transfer scroll or a world-boss question pool. Same data shape (required A, level, required B → result). Records in the Codex. Teaches that ideas combine. | P4 |
| 5 | Time-phased spawns | Boss fights as phases in data: easy recall → mixed → transfer question; "telegraphed" hard question with a warning line. Scale by question tier, not by clock, to avoid time pressure for beginners. | P4 |
| 6 | Meta tree with refunds | A skill tree for **study aids** (more hint charges, extra echo slot, Tome quick-read). Refundable so choices never feel wrong. No stat that skips learning. | P4 |
| 7 | Village hub | Later idea for the "study room": daily small requests (= one echo session), letters from the fairies that mark milestones (fits Fairy Memory), a garden that grows from reviewed cards. Expeditions = spaced-review timers. **Skip the gacha**: random paid-feeling pulls conflict with "no streak penalties, earned-only cosmetics". | after P6 |
| 8 | Save safety | IndexedDB: `schema_version` + migration, write new record then switch pointer, keep last good copy, sanitize every loaded field, "recovered from backup" notice, `?nosave` dev flag. | P1/P3 |
| 9 | Safe updates | PWA service worker equivalent of the boot-fail counter: if the new version fails to start twice, fall back to the cached previous one. Packs carry a hash; sign them later if packs come from outside. | P3 |
| 10 | Locale keys | `kind.id.field` keys in one CSV for EN/VI UI strings; `t(key, fallback)`; data items carry ids, not display text. Vietnamese needs no special line-break code, but keep the hook. | P1 |
| 11 | One UI source sheet → sliced kit + manifest | Draw (or generate) one washi-and-ink sheet: panels, buttons, seal stamps, HP bar, card frames. Slice into CSS `border-image` pieces with a `ui-kit.json` (sizes, slice margins, 1x/2x). Keeps an AI-assisted look consistent. | P1 themes / P4 |
| 12 | Tutorial spotlight | Fits "staged unlock of systems": first time Trials / Codex / Bestiary unlock, a spotlight card points at it once; `tutorials_done` in state. | P2 |
| 13 | Asset manifests + CREDITS per folder | Every art/sound folder gets `CREDITS.md` (source, licence, tool, date) and a manifest; the content validator fails the build on an asset with no credits line. Directly answers open item "licence check of prototype assets". | P1 |
| 14 | Dev switches | `?dev=1` → jump to rank, preload a pack, skip to a boss phase, set echo due dates. Saves Claude quota during testing. | P1 |
| 15 | Reward-screen polish | Staged open (dim → header → cards), focus lift, small sounds (off by default). Cheap with CSS animations; adds "feel" without art cost. | P4 |

## What not to take

- Any of its art, sprites, UI sheets, sounds, text or numbers.
- Real-time horde combat, spatial grids, per-second scaling: wrong game for a study tool.
- Gacha with pity rates, endless time pressure, "extreme" modes: conflict with "mistakes are not punishment" (conflict #4) and anti-farm rules.
- Downloading code at runtime from a public URL without a signature.

## Open questions this leaves

- Tuning numbers (XP curve, reward weights) were not decoded; ours must come from our own playtests anyway.
- Whether PixelLab (or a similar tool) is worth it for the washi/ink style: the reference shows the pipeline works for pixel art; ink style is untested. Decide in P4 with a one-sheet trial.
