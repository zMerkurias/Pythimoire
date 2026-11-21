# Pythimoire PRD (MVP, closed alpha)

Companion files: [BRIEF](BRIEF.md) · [COMBAT](COMBAT.md) · [FLOWCHARTS](FLOWCHARTS.md) · [WIREFRAMES](WIREFRAMES.md) · [PIPELINE](PIPELINE.md)

## Goal
A learner can study a topic through quests and trials, fight a boss using what they learned, and see proof of what they can do alone.

## Users
- **Beginner student**: no CS background, needs explained prerequisites and optional help.
- **Self-learner**: follows an online course, wants practice, revision and a visible record.

## Scope
**In MVP:** Quests · Trials with per-option "why" · Echoes · Hint ladder 0–4 · Codex (archive + highlights) · Mastery states · Chronicle · Bestiary · Secret Scrolls · Boss fight (3 classes, 3 fairies, Amulet) · XP and ranks · EN/VI UI · offline use · report-a-question.

**Out of MVP:** equipment and stats, skill trees, fairy levels, multiple fairies at once, random combat effects, world map, adaptive AI, community content, payments.

## Requirements
Priority: **M** must, **S** should.

### Learning loop
| ID | Requirement | Pri | Acceptance |
|---|---|---|---|
| L1 | Trial shows a question, options, and an explanation for **every** option after answering | M | Validator rejects items missing a "why" |
| L2 | Missed trials return as reworded echoes, missed first | M | Missed item is scheduled; echo shown before others |
| L3 | Quest = checklist of steps; ticking grants XP once | M | No double XP on re-tick |
| L4 | Codex keeps a full archive plus a small highlight set; entries link to quests and questions | M | Highlights chosen by rule or learner; archive unlimited |
| L5 | Mastery states discovered → studied → practiced → mastered; mastered needs a later independent success | M | Helped win never sets mastered |
| L6 | Assistance level stored per attempt, separate from mastery | M | Attempt record has `hintLevel` |
| L7 | Secret Scroll offered after a scaffolded win; no hints available | S | Scroll hides the hint button |
| L8 | Recurring mistakes map to Bestiary foes; linked correct answers reduce foe HP | S | Foe HP persists and drops |
| L9 | Systems unlock in stages (Quests, Trials, Codex first) with a one-time spotlight tip | S | Tip shows once per system |

### Combat
| ID | Requirement | Pri | Acceptance |
|---|---|---|---|
| C1 | Player picks a class (Knight, Mage, Archer) and a fairy (Lumi, Tsubaki, Noctis) before a boss fight | M | Any of the 9 pairs can start a fight |
| C2 | Engine resolves a fight deterministically in the order in COMBAT | M | Same inputs → same log, in tests |
| C3 | Class opening and standard abilities behave as specified | M | One unit test per ability |
| C4 | Fairy energy 0–3, hint costs 1, recovery visible in UI | M | UI shows energy, state, turns left |
| C5 | Each fairy's active ability behaves as specified | M | One unit test per ability |
| C6 | Amulet resonance charges, is visible, and Chrono Reversal fires once on lethal damage | M | Priority Lumi → Amulet verified |
| C7 | Boss telegraphs its next action | M | Telegraph text/icon shown each turn |
| C8 | A defeat gives a rematch with echoes of missed questions; no XP loss | S | Rematch uses missed items |
| C9 | All numbers come from config, not code | M | No literals in engine rules |
| C10 | Fight log explains each result (damage, shield, save) | S | Log lines map to events |

### Platform
| ID | Requirement | Pri |
|---|---|---|
| P1 | Works fully offline after first load | M |
| P2 | Phone and laptop layouts | M |
| P3 | Export / import progress file; no lost progress after a bad update | M |
| P4 | "Report this question" on every question | M |
| P5 | Invite-only access for alpha | M |
| P6 | Reduced-motion setting honored by all effects | S |

## Rules that must hold
- No XP, HP or mastery penalty for asking a hint beyond its energy cost.
- No timer bonuses; no streak resets.
- No question or ability outcome decided by a model.
- Anti-farm: repeating easy items yields diminishing XP.

## Metrics (alpha)
Independent solve after a hint · retention after days · misconception recurrence · fights completed per learner · reports per 100 questions.

## Open decisions
See COMBAT "Open decisions" (8 items), plus: first sample topic; XP curve; invite gate vendor.
