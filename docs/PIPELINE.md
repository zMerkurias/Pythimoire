# Development pipeline

Phases are sized in **build sessions**. A phase ends only when its exit criteria are met. See [WORKFLOW](WORKFLOW.md) for the day-to-day loop.

## 1. Architecture

| Part | Holds | Form |
|---|---|---|
| **Engine** | Rules and UI: trials, quests, XP, combat, hints, scheduling, sync | JavaScript ES modules, no framework at first |
| **Content pack** | Questions, echoes, foes, bosses, quests, codex, dialogue, all numbers | Markdown sources → JSON |

Rules:
- The engine knows nothing about any subject. Every number (HP, XP, energy, caps) is pack or config data (see COMBAT config keys).
- **Game logic is pure modules** with no page access, so it is unit-testable and wrappable for mobile (Capacitor).
- **One JSON Schema per kind** (trial, echo, foe, boss, boss-move, class, fairy, quest, reward, codex entry). The validator checks each.
- **Event bus** (`events.js`): systems emit and subscribe; they do not call each other. Chronicle, XP, Bestiary, toasts, sound and fx subscribe.
- **Combat engine** is a deterministic state machine (`CombatState` in COMBAT) with a seeded log; UI only renders state.
- **Locale keys:** UI strings in one CSV (`key,en,vi`), keys `kind.id.field`; content holds ids, not display text.
- **Asset credits:** every art/sound folder has `CREDITS.md` (source, licence, tool, date); missing line fails the build.
- **Dev switches:** `?dev=1` (jump to rank, preload pack, start a fight with chosen class/fairy/boss, set echo dates), `?nosave`.
- **Pack manifest:** `id`, `version`, `layer` (core / applied), `license`, `language`, `requires_engine`. Each question carries concept IDs, objective, difficulty, source, language, version, review status.

### Storage and sync
| Layer | v1 | Later |
|---|---|---|
| Device | IndexedDB, source of truth, offline | same |
| Sync | `SyncAdapter` (`pull`, `push`), free-tier backend | swap adapter, app unchanged |
| Access | invite-only magic link + access gate | open sign-up |
| Backup | JSON export / import | cloud backups |

- Merge: per-item timestamps, newest answer wins, union of ticks with untick times, reset epochs.
- `schema_version` + migrations; migration makes a backup first. Write new record then switch pointer; keep last good copy; sanitize loaded fields; show a "recovered from backup" notice.
- Safe updates: service worker falls back to the cached version after 2 failed starts. Packs carry a SHA-256; sign packs before accepting outside ones.

### Models
v1 has **no model calls at runtime**. Authoring only: a local model drafts echoes, "whys" and codex text; Python AST supplies code facts; checks run local-first. Hosted help is a later phase with caching and per-user caps.

## 2. Phases

| Phase | Goal | Exit criteria |
|---|---|---|
| **P0 Foundation** | Plan and decide | Docs committed (done) |
| **P1 Learning core** | Engine runs a pack | Trials + echoes, quests + XP + ranks, Codex, Bestiary, Secret Scrolls from JSON; validator (schemas, denylist, credits); event bus; locale CSV; save safety; `?dev=1`; ~30-question sample pack; offline single page; unit tests |
| **P2 Learning depth** | Teach well | Chronicle; mastery states; hint ladder 0–4 (authored); assistance stored apart from mastery; echo scheduling; scroll offered after scaffolded wins; tutorial spotlights |
| **P3 Combat prototype** | One complete fight, rules proven | Combat engine + log; 3 classes, 3 fairies, energy, Amulet; 1 boss; all COMBAT invariants have tests; text-only UI; 9-combo balance matrix run; open decisions 1–8 resolved in COMBAT |
| **P4 Combat UI + alpha shell** | Invited people play | Loadout, combat, result screens (WIREFRAMES); telegraphs; fx (telegraph → burst → aftermath, reduced motion); PWA, sync, invite login, export/import, report button; 3–5 testers, 2 weeks, no lost progress |
| **P5 Combat depth** | More to fight | Boss archetypes (Golem, Wraith, Archer) each playable by every class; question types: code completion, debugging, ordering, output prediction; rematch; local + world bosses; anti-farm XP; cosmetics (earned only); grimoire mode |
| **P6 Adaptive** | Smarter practice | Eval harness first; then hybrid search, grounded generator, quality check, learner model (Elo + FSRS), mistake classifier, concept graph; each ships only if it beats its baseline |
| **P7 Validate** | Decide release | 5–10 learners; retention and independent-solve measured; licensing, privacy, cost reviews; mobile build tested |

Later (after P7): guiding-fairy agent, world map, community content. See [IDEAS](IDEAS.md).

## 3. Content pipeline
```
author → draft → auto checks → human review → publish
                                   ↑              │
                                   └── reports ───┘
```
| Step | Output |
|---|---|
| Author: concepts, questions, sources in `content/<pack>/src/*.md` | `status: draft` |
| Draft: local model fills echoes, whys, codex text; AST fills code facts | draft items |
| Checks (no model): schema, unique IDs, exactly one correct option, a why per option, concept IDs and prerequisite cycles, licence and source, length, locale keys EN+VI, asset credits, **denylist scan** | pass / fail |
| Checks (model): shuffle consistency, judge rubric, grounding | `status: checked` |
| Review: human | `status: reviewed` |
| Publish: only `reviewed` items | `dist/packs/<pack>@<version>.json` |

Status: `draft → checked → reviewed → published`; exits `flagged`, `retired`. A learner report sets `flagged`.

## 4. Test pipeline
| Level | Checks | Tool | When |
|---|---|---|---|
| Engine unit | XP, mastery, scheduling, merge, **combat invariants and each ability** | `node --test` | every commit |
| Combat sim | Seeded fights for all 27 class/fairy/boss combos; no dominant combo, no infinite survival | script over the engine | every balance change |
| Sync | Offline edits merge; epochs; migrations; corrupt-save recovery | fixtures | every commit |
| Content | Content checks above | Python `unittest` | every pack build |
| Smoke | Install, trial, fight, sync, offline, phone + laptop | checklist in `docs/` | every alpha release |
| AI eval (P6) | Hit@1/3, groundedness, judge reject rate, position bias | gold set, dated results | every prompt/model change |
| Learning metrics (P7) | Retention, independent solve after hint | opt-in event log | per test round |

CI: GitHub Actions runs unit, sim, sync and content checks on each push.

## 5. Release
1. Tests, sim and content checks green; denylist clean.
2. Bump engine (semver) and changed packs.
3. Changelog + `DEVLOG.md` entry.
4. Build; deploy preview; run smoke checklist.
5. Promote to alpha URL; tag `v0.x.y`; tell testers what changed.
6. Rollback: redeploy previous tag (migrations back up first).
