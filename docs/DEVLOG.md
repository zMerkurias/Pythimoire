# Devlog

Newest first.

## 2026-11-22: audit and P3 combat engine foundation
- `docs/AUDIT.md`: repository audit, PRD gap matrix and decision log. Added `CLAUDE.md`.
- `prototypes/engine/combat.js`: pure, seeded `CombatState` engine with `startCombat` / `step`. Ordered events with stable ids follow COMBAT's event order. It covers Archer (Twin Arrow, Combo), Noctis (hints, energy, recovery, Mind Acceleration), the Amulet (resonance, Chrono Reversal), one boss with a telegraphed cycle, echoes and the rematch-misses-first rule. Other classes and fairies are refused until their open decisions are settled.
- `prototypes/content/combat-fixture.json`: numbers for open decisions 1, 3, 4, 7 and 8, labeled as a test fixture, not canon.
- `prototypes/tests/combat.test.mjs`: 26 tests, covering determinism, no input mutation, event order, answer-once, Twin Arrow/Combo, boss-0-stops, stun, shield, armor, HP bounds over 200 seeded fights, Noctis never removing the answer, energy/recovery, Chrono once, resonance, echoes and rematch. A mutation check showed each invariant test fails when its rule is broken.
- Demo now consumes the engine (served from the repo root; `?seed=` replays a fight). Fixes: echoes had the original question's whys; the defeat screen promised a rematch with misses first, which the code did not do; one fight could mark a concept "mastered".
- Still open: the 8 COMBAT decisions; Knight, Mage, Lumi and Tsubaki; the 9-combo balance sim.

## 2026-11-17: combat direction and doc reset
- Added the combat and abilities direction (3 classes, 3 fairies, fairy energy, Power Amulet, boss telegraphs).
- Wrote `BRIEF`, `PRD`, `COMBAT`, `FLOWCHARTS`, `WIREFRAMES`, `WORKFLOW`; rewrote `PIPELINE`, `IDEAS`, `README`.
- Phases re-cut: combat prototype is now P3, before the alpha shell.
- Removed personal and prototype-specific notes from the docs.
- Spec gaps found in the combat draft are listed in `COMBAT.md` open decisions (recovery model, Mage standard ability, missing Lumi step in the event order).

## 2026-11-15: project start
- Standalone project; planning docs and reference study written.
- Decided: offline PWA first (mobile wrapper later), closed alpha, free-tier sync behind an adapter, private repo, content in English with EN/VI interface.

## Open
- Pick sync backend and invite gate; check free-tier limits.
- Name check (PSF trademark, clashes, domain).
- Licence check for every art, font and sound asset.
- Choose open sources for the core sample pack.
- Resolve COMBAT open decisions 1–8 (P3).

## Checklists

### P0 Foundation
- [x] Planning docs, decisions, git repo
- [ ] Private GitHub repo pushed

### P1 Learning core
- [ ] Pack schemas (one per kind) and `manifest.json`
- [ ] Validator: schemas, denylist, `CREDITS.md`
- [ ] `events.js`, locale CSV + `t()`, save safety, `?dev=1`, `?nosave`
- [ ] Sample pack (~30 questions, self-written)
- [ ] Trials + echoes · Quests + XP + ranks · Codex · Bestiary · Secret Scrolls · themes + EN/VI
- [ ] Build script: engine + pack → one offline page
- [ ] `node --test` for XP and echo rules
- [ ] Exit check: runs offline; validator passes

### P3 Combat prototype
- [x] `CombatState` + event-order resolver + seeded log (`prototypes/engine/combat.js`)
- [ ] Classes: Knight, Mage, Archer (Archer done)
- [ ] Fairies: Lumi, Tsubaki, Noctis; energy and recovery (Noctis + shared energy/recovery done)
- [x] Amulet resonance + Chrono Reversal (fixture values)
- [x] One boss with telegraph (Iron Golem, fixture cycle)
- [ ] Invariant tests (done for the implemented scope); 9-combo sim; open decisions resolved
