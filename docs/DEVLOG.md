# Pythimoire devlog

Newest entry first.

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
- [ ] Python validator for the schema + denylist scan (stdlib only)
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
