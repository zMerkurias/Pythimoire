# Pythimoire development pipeline

From the Study Book prototype to a product. Phases are sized in **build sessions**, not weeks: work happens when a week's lab is done and Claude quota is left over. Each phase ends only when its exit criteria are met.

## Ground rules

- **Learning first, RPG second.** A feature that does not help understanding, retention or transfer waits.
- **Reuse the prototype.** Port what works; redesign only what the spec says is broken (the Codex).
- **Cheap work goes to cheap tools.** Python does mechanical work, the local model drafts, Claude reviews and does the hard reasoning.
- **Nothing personal ships.** Course content, the Study Book's data, names, IDs, emails and keys never enter this repo.
- **Private for now.** All rights reserved; private GitHub repo; closed alpha by invite only.

## 1. Architecture

### 1.1 Engine vs content packs

| Part | What it holds | Form |
|---|---|---|
| **Engine** | Rules and UI: trials, quests, XP, bosses, hint ladder, scheduling, sync | JavaScript ES modules, no framework at first |
| **Content pack** | Questions, echoes, foes, bosses, quests, Codex, Tomes, dialogue lines, numbers (XP, HP, caps) | Markdown sources → built into JSON |
| **Private overlay** | Your own course content (from the Study Book) | A pack loaded from a local path, never committed |

- The engine knows nothing about any course. Every number (boss HP, hearts, XP, heal caps) lives in pack data.
- A pack has a `manifest.json`: `id`, `version`, `layer` (core / applied / personal), `license`, `language`, `requires_engine`.
- Every question carries the labels already decided: concept IDs (with prerequisites), objective, difficulty, thinking level, source, language, version, author, review status.
- **One JSON Schema per kind** (trial, echo, foe, boss, boss-move, quest, reward, codex entry, curve). The engine reads only these kinds; the validator checks each one. Items carry ids, never display text (see locale keys below).
- **Event bus:** one small `events.js` emitter (`trial_answered`, `echo_due`, `foe_damaged`, `quest_step_done`, `rank_up`, `codex_discovered`, `hint_used`…). XP, Chronicle, Bestiary, toasts and sound subscribe; systems do not call each other. The Chronicle is just "log selected events".
- **Locale keys:** UI strings live in one CSV (`key,en,vi`) with keys `kind.id.field`; `t(key, fallback)`; content items hold ids only.
- **Asset credits:** every art/sound folder has a `CREDITS.md` (source, licence, tool, date) plus a manifest (sizes, slice margins, 1x/2x for the UI kit). A missing credits line fails the build.
- **Dev switches:** `?dev=1` jumps to a rank, preloads a pack, skips to a boss phase, sets echo due dates; `?nosave` runs without writing state.
- **Mobile-ready:** the engine is plain web code with no desktop-only APIs. The same build becomes a phone app later by wrapping it (Capacitor). Keep game logic in modules that do not touch the page, so it can be tested and reused.

**Reused from the prototype:** the Python stdlib build (`build_book.py` → one offline page), the trial format (per-option "why" + echoes), short hashed keys, themes (Washi / Sumi / Parchment), EN/VI strings, the rank ladder.

### 1.2 Storage and sync

| Layer | v1 (closed alpha) | Room for later |
|---|---|---|
| On device | IndexedDB, the source of truth; works offline | same |
| Sync | One `SyncAdapter` interface (`pull`, `push`) with a free-tier backend (Supabase: login + Postgres + per-user row security) | swap the adapter for a paid tier or your own server; app code unchanged |
| Access | Invite-only: magic-link login for invited emails; site behind an access gate (e.g. Cloudflare Access free tier) | open sign-up, roles, teams |
| Backup | Export / import a JSON file | automatic cloud backups |

- **Merge rules are reused as-is** from the prototype: per-item timestamps, newest answer wins, union merge of ticks with untick timestamps, reset epochs.
- Store a `schema_version` with local data. Each upgrade has a migration function and makes a backup export first.
- **Save safety:** write the new record, then switch the pointer; keep the last good copy; sanitize every loaded field; show a "recovered from backup" notice instead of failing silently.
- **Safe updates (P3):** the service worker counts failed starts; after two, it falls back to the cached previous version. Packs carry a SHA-256 (integrity only); sign packs before accepting any from outside. Never fetch code at runtime from an unsigned URL.
- Free-tier limits must be checked at setup time and noted in `DEVLOG.md`.

### 1.3 Where models run

| Use | When | Where | Cost |
|---|---|---|---|
| Drafting echoes, "why" text, Codex text | authoring | local model (OpenAI-compatible, `127.0.0.1:8080`), as in `local_draft.py` | free |
| Code facts for the Codex | authoring | Python AST, no model | free |
| Quality checks (judge, shuffle test, grounding) | authoring | local model first; Claude only for hard cases | free / low |
| Embeddings for search | build time | local model; vectors shipped in the pack | free |
| Fairy: static and template lines | runtime | no model | free |
| Fairy: intelligent help | runtime, later | hosted API, cheap model first, per-user cap, cached by question + hint level | real cost |

v1 has **no model calls at runtime**. Everything a learner sees was drafted, checked and reviewed beforehand.

## 2. Phases

| Phase | Goal | Exit criteria |
|---|---|---|
| **P0 Foundation** | Plan, decide, set up the repo | Docs committed; open decisions listed in `DEVLOG.md` |
| **P1 Engine extraction** | Rebuild the prototype's features as an engine that reads a content pack | Trials, echoes, quests, Oracle/Tomes, Bestiary, Codex, Secret Scrolls and XP work from a JSON pack; schema validator passes (one schema per kind, denylist, asset `CREDITS.md` check); event bus; locale-key CSV (EN/VI); save-safety basics; `?dev=1`; a self-written core sample pack (~30 questions); no course content in the repo; runs offline from one page |
| **P2 Core learning loop** | Spec phase 1: make it teach well | Chronicle; curated Codex with highlight set + Mastery states (discovered → mastered); hint ladder levels 0–4 (authored); assistance tracked apart from mastery; echo scheduling (simple boxes first); scrolls offered after scaffolded wins; "mastered" needs an independent later success; first-use tutorial spotlight per unlocked system (`tutorials_done` in state); learning reward cards (3 choices, filler card, weighted by need) |
| **P3 Closed alpha shell** | Let invited people use it | Installable PWA; IndexedDB + sync adapter + invite login; export/import; "report this question" button; service-worker fallback after 2 failed starts; 3–5 invited testers use it on phone and laptop for 2 weeks with no lost progress |
| **P4 RPG layer** | Spec phase 2 | Local and world bosses (data-driven numbers); rematch with echoes + hint power-up; grimoire page-flip mode; 3 fairies with static + template dialogue; anti-farm XP; concept fusion (data recipe: concept A at level N + B → transfer scroll or boss pool); boss phases in data (recall → mixed → transfer, scaled by question tier, not the clock); refundable study-aid tree; reward-screen polish; one-sheet UI-kit trial; first cosmetics (earned only) |
| **P5 Adaptive AI** | Spec phase 3, in the order already decided | Eval harness first; then hybrid search, grounded generator, quality check, learner model (Elo + FSRS, ~70% target), mistake classifier, concept graph; each ships only if it beats its baseline on the eval set |
| **P6 Validate** | Spec phase 5 | 5–10 learners; retention and independent-solve measured; licensing, privacy and inference-cost reviews done; mobile build (Capacitor) tested; then decide on public release and money |

Later work (fairy agent, world map, community) is listed in `IDEAS.md` and gets a phase only after P6.

## 3. Content pipeline

```
author → local-model draft → automatic checks → human review → publish
                                                      ↑              │
                                                      └── reports ───┘
```

| Step | Who / what | Output |
|---|---|---|
| **1. Author** | You write concept notes, questions and sources in markdown; each item cites an open or self-written source | `content/<pack>/src/*.md` |
| **2. Draft** | Local model fills echoes, option "whys", Codex text; AST fills code facts | items with `status: draft` |
| **3. Auto checks (no model)** | Python script: schema, unique IDs, exactly one correct option, every option has a "why", concept IDs exist, prerequisites have no cycles, license and source set, length limits, language tag, locale keys present in EN and VI, every asset has a `CREDITS.md` line, **denylist scan** (course names, emails, keys, personal paths) | pass / fail report |
| **3b. Auto checks (model)** | Local model: answer-shuffle self-consistency (position bias), judge rubric (clear, one right answer, why supports answer), grounding against the cited source | scores + `status: checked` |
| **4. Human review** | You review the queue; Claude only for items you cannot judge | `status: reviewed`, reviewer, date |
| **5. Publish** | Build only `reviewed` items into the pack; bump pack version; changelog line | `dist/packs/<pack>@<version>.json` |
| **Feedback** | A tester report sets `status: flagged`; the item goes back to step 4 or is `retired` | |

Status flow: `draft → checked → reviewed → published`, with `flagged` and `retired` as exits.

## 4. Eval and test pipeline

| Level | What it checks | Tool | When |
|---|---|---|---|
| Engine unit tests | XP rules, boss HP/hearts, rematch, scheduling, mastery rules, merge rules | `node --test` (built in, no packages) | every commit |
| Sync tests | Two devices edit offline, then merge; reset epochs; migrations; corrupt-save recovery from backup | fixtures from the prototype's rules | every commit |
| Content checks | Steps 3 and 3b above | Python stdlib (`unittest`) | every pack build |
| Smoke test | Install, play a trial, sync, offline mode, phone + laptop | manual checklist in `docs/` | every alpha release |
| AI eval harness (P5) | Retrieval Hit@1/Hit@3, groundedness, judge reject rate, position bias, classifier accuracy, agent traces | fixed gold set = reviewed questions; results saved by date | every prompt, model or retrieval change |
| Learning metrics (P6) | Retention after days, independent solve after a hint, misconception recurrence | anonymized event log from testers (opt-in) | per test round |

CI: GitHub Actions runs unit, sync and content checks on each push (free minutes on private repos are enough for this).

## 5. Release steps

1. All tests and content checks green; denylist scan clean.
2. Bump versions: engine (semver) and each changed pack separately.
3. Changelog line and a `DEVLOG.md` entry.
4. Build; deploy to a preview URL.
5. Run the smoke checklist on phone and laptop.
6. Promote preview to the alpha URL; tag the commit (`v0.x.y`).
7. Tell testers what changed and what to try.
8. **Rollback:** redeploy the previous tag. Local data is safe because migrations back up first.
