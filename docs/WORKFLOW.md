# Workflow

## Feature loop
```mermaid
flowchart LR
  I[Pick item from PRD] --> S[Spec in docs: rules, config keys, acceptance]
  S --> T[Write failing test]
  T --> C[Implement in engine module]
  C --> U[Wire UI to state/events]
  U --> V[Run tests + sim + preview]
  V -->|fail| C
  V -->|pass| D[Update docs + DEVLOG, commit]
```

## Definition of done
- Acceptance line in the PRD is met and has a test.
- No new literals for numbers; values live in config or pack data.
- UI reads state only; strings use locale keys; reduced motion respected.
- Docs and `DEVLOG.md` updated if a rule, flow or screen changed.

## Combat change checklist
1. Change the rule in [COMBAT](COMBAT.md) first (including config keys and open decisions).
2. Add or update the invariant test.
3. Re-run the seeded sim for all combos; note any dominant or infinite-survival result.
4. Update FLOWCHARTS / WIREFRAMES if turn order or screens changed.

## Content change
Author in markdown → run the content checks → review queue → publish a new pack version. Never edit built JSON by hand.

## Branches and commits
- `main` is always releasable. Work on `feat/<topic>` or `fix/<topic>`; squash-merge.
- Commit messages: imperative, one topic. Tag releases `v0.x.y`.
- Private repo; all rights reserved. No third-party art, sound or text without a `CREDITS.md` line.

## Cadence
Work in sessions: one phase item per session, ending with passing tests and a DEVLOG line. Cheap mechanical work goes to scripts; drafts to the local model; review and hard design to Claude.
