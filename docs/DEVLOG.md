# Pythimoire devlog

Newest entry first.

## 2026-11-15: source re-read and reference study

**Done**
- Re-read all three `.docx` sources. `Potential update.docx` has the same text as `Pythimoire TBA.docx`, so it adds no new requirements. `Grimoire of AI.docx` is unchanged.
- Read the WuWa Survival teardown (`reference-study-wuwa-survival.md`); the game build lives in git-ignored `ref/`.
- Folded its 15 takeaways into `PIPELINE.md` (schema per kind, event bus, locale keys, asset credits, dev switches, save safety, safe updates, reward cards, fusion, boss phases) and `IDEAS.md`.

**Decided**
| Topic | Decision |
|---|---|
| Reference assets | None of its art, sound, text or numbers are used. |
| Gacha, time pressure | Rejected (conflicts #4, #6). |
| Runtime code download | Not without a signature. |

## 2026-11-15: project start

**Done**
- Started Pythimoire as a standalone project, separate from the private Study Book.
- Read the master spec, the friends brief and the Study Book hand-over.
- Wrote `PIPELINE.md`, `IDEAS.md`, this log and `README.md`.

**Decided**
| Topic | Decision |
|---|---|
| Platform v1 | Web app (offline PWA), built so it can be wrapped as a mobile app later (Capacitor). No desktop app. |
| Access | Closed alpha: only you and invited people. |
| Sync | Free-tier hosted sync for testing, behind a swappable adapter so a serious backend can replace it later. |
| Code and content | Private, all rights reserved. Private repo. |
| Time | No fixed hours: build only when the week's lab is done and Claude quota is left over. Phases are sized in sessions. |
| Language | Default kept: content in English; interface EN + VI as in the prototype. |

**Open**
- Choose and set up the sync backend (Supabase free tier suggested) and the invite gate; check free-tier limits.
- Name check: PSF "Python" trademark policy, clashes with existing products, domain.
- License check of prototype assets (ninja art, fonts, sounds) before any invite.
- Which open sources to use for core content (check each license).

## Phase checklists

### P0 Foundation
- [x] Planning docs written
- [x] Key decisions recorded
- [x] Git repo initialised, docs committed
- [ ] Private GitHub repo created and pushed (your call)

### P1 Engine extraction (next)
- [ ] Write the content-pack schema (`manifest.json`, trials, echoes, quests, foes, codex, tomes) from the prototype's formats
- [ ] Python validator: one schema per kind, denylist scan, `CREDITS.md` check per asset folder (stdlib only)
- [ ] `events.js` event bus; Chronicle subscribes to selected events
- [ ] Locale-key CSV (`kind.id.field`, EN + VI) and `t(key, fallback)`
- [ ] Save safety: `schema_version`, migrations with backup, last-good copy, sanitized loads, `?nosave`
- [ ] `?dev=1` switches (jump to rank, preload pack, set echo due dates)
- [ ] Self-written core sample pack, ~30 questions with echoes, no course content
- [ ] Engine skeleton: ES modules; game logic kept apart from the page
- [ ] Port Trials + echoes
- [ ] Port Quests + XP + ranks
- [ ] Port Oracle/Tomes quick-read and the Codex
- [ ] Port Bestiary and Secret Scrolls
- [ ] Port themes and EN/VI strings
- [ ] Build script: pack + engine → one offline page
- [ ] `node --test` unit tests for XP and echo rules
- [ ] Private overlay: load a pack from a local path that is git-ignored
- [ ] Exit check: everything above runs offline from one page; validator passes; repo holds no course content
