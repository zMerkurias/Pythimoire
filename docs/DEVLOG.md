# Devlog

Newest first.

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
- [ ] `CombatState` + event-order resolver + seeded log
- [ ] Classes: Knight, Mage, Archer
- [ ] Fairies: Lumi, Tsubaki, Noctis; energy and recovery
- [ ] Amulet resonance + Chrono Reversal
- [ ] One boss with telegraph
- [ ] Invariant tests; 9-combo sim; open decisions resolved
