# Combat and abilities spec

Source: `docs/source/Combat and Abilities draft.txt` (v0.1). This file is the working copy for developers. Values marked **TBD** are config keys to fill by playtest; do not hardcode them.

## Rules of the system
1. Combat is deterministic and runs in the engine. Models may write questions and hints; they never decide outcomes.
2. No class or fairy is required to win any boss.
3. Asking for a hint never ends progress and never reduces mastery credit by itself.
4. Speed is not understanding: no timer bonuses.
5. MVP stats: HP, damage, shields, class effects, fairy energy, amulet resonance. No STR/DEX/equipment/skill trees.

## Turn loop
1. Opening question → class **opening ability** resolves on the answer.
2. Player turn: answer a question (attack) or use an ability; may request a hint first.
3. Resolve damage, shields, buffs.
4. Boss acts (skipped if stunned).
5. Lethal check → Lumi → Amulet.
6. End-of-turn effects, fairy recovery, resonance update.
7. Repeat until a side is at 0 HP. Boss defeat ends combat immediately.

## Classes
| Class | Identity | Opening ability (once) | Standard ability |
|---|---|---|---|
| **Knight** | Defense, counters | *Opening Guard*: correct → 1 damage, boss stunned; bonus question: correct → +2 damage; stunned boss cannot counter | *Counter Stance*: next boss attack is parried and countered on a correct answer; wrong → take the hit. Counter damage **TBD** |
| **Mage** | Protection | *Frost Shield*: correct → 2 shield stacks (1 damage each, absorbed before HP) | none yet (gap, see open decisions) |
| **Archer** | Consistency | *Twin Arrow*: correct → 2 arrows × 1 damage | *Combo*: streak of correct answers deals 1 / 2 / 3+ damage (cap 3); a wrong answer resets |

## Fairies
Shared: energy max **3**, starts at 3; a hint costs **1**; at 0 the fairy **recovers** +1 per completed turn until 3. UI always shows energy, available/recovering, turns left. Personality changes wording only; help quality is equal.

| Fairy | Domain | Active ability |
|---|---|---|
| **Lumi** | Light, hope | *Dawn's Embrace*: lethal damage leaves 1 HP; +1 HP at the start of the next 2 player turns; once per fight; then 4-turn recovery |
| **Tsubaki** | Spirit, resolve | *Phantom Partner*: 2 player turns; successful attacks +1 damage and heal 1 HP; healing capped at 2 HP per activation |
| **Noctis** | Mind, insight | *Mind Acceleration*: 2 player turns; removes one validated-wrong option and gives a subtle clue; never reveals the answer |

Hint ladder: 0 none · 1 nudge · 2 concept · 3 toy example / scaffold · 4 full explanation. Assistance level is stored separately from combat result and mastery.

## Power Amulet
- **Resonance** charges separately from fairy energy; small bonus for independent correct answers; hints do not reduce it; the player can see it charging, but the blessing is discovered, not explained.
- **Chrono Reversal** (once per fight, automatic on lethal damage): HP to 50% max, fairy energy to full, fairy enters 4-turn recovery, boss HP unchanged.

Lethal-damage priority: ordinary defenses → Lumi *Dawn's Embrace* → Amulet *Chrono Reversal* → defeat. Show feedback for whichever fires.

## Bosses
| Boss | Mechanic | Skill tested |
|---|---|---|
| Iron Golem | Defensive | Consistency, accuracy |
| Frost Wraith | Resource pressure | Planning |
| Phantom Archer | Accuracy | Precision |

Every boss shows a **telegraph** (what it will do next) so the player can see why they won or lost. Question types: multiple choice (MVP); later code completion, debugging, code ordering, output prediction, short coding tasks.

## Engine event order
`PLAYER_TURN_STARTED → HINT_REQUESTED → FAIRY_ENERGY_SPENT → PLAYER_ANSWERS → ANSWER_VALIDATED → CLASS_ABILITY_RESOLVED → FAIRY_ABILITY_RESOLVED → DAMAGE_CALCULATED → DEFENSES_APPLIED → PLAYER_HP_UPDATED → BOSS_ACTION_RESOLVED → LETHAL_CHECKED → FAIRY_SAVE_CHECKED → AMULET_CHECKED → END_OF_TURN_EFFECTS → FAIRY_RECOVERS → RESONANCE_UPDATED → NEXT_TURN_STARTED`

(`FAIRY_SAVE_CHECKED` added: the draft's list had no Lumi step.)

## State (single source of truth)
```
CombatState { turn, ended, player{hp,maxHp,class,shield,combo,openingUsed},
              boss{hp,maxHp,stunned,nextAction}, fairy{name,energy,state,recoveryTurns,abilityTurns,abilityUsed},
              amulet{resonance,threshold,blessingUsed} }
```
UI reads state; it never infers ability status from the screen.

## Invariants (unit-test each)
- One answer resolves once; once-per-fight effects never re-fire.
- HP never below 0 or above max; shield never negative.
- Recovery timers drop exactly once per completed turn.
- Stunned boss skips its action; wrong answer resets Archer combo.
- Noctis never removes the correct option.
- Boss at 0 HP stops all later steps.

## Config keys (all TBD unless stated)
`player.hp`, `boss.hp[]`, `boss.damage[]`, `knight.counterDamage`, `fairy.energyMax=3`, `fairy.hintCost=1`, `fairy.recoveryPerTurn=1`, `fairy.abilityCost`, `amulet.threshold`, `amulet.gainPerAnswer`, `amulet.independentBonus`, `amulet.revivePct=0.5`, `lumi.recoveryTurns=4`, `tsubaki.durationTurns=2`, `tsubaki.healCap=2`, `noctis.durationTurns=2`, `archer.comboCap=3`.

## Open decisions
1. Base HP and boss damage.
2. Do class and fairy abilities cost a turn or fire automatically?
3. Do fairy abilities cost energy, and does recovery lock **hints** too? (Locking hints for 4 turns conflicts with rule 3; proposal: recovery never blocks hint levels 1–2.)
4. Recovery wording conflict: Lumi/Amulet say "4-turn recovery" while energy regenerates 1 per turn from 0 to 3. Pick one model.
5. Mage has only an opening ability; add a standard ability or accept a lighter class.
6. Can Dawn's Embrace and Chrono Reversal both fire in one fight? (Draft priority says yes.)
7. Amulet: full resonance before the fight, or charge during it?
8. Boss telegraph and question-selection rules.

## Balance checks before adding stats
Test 3 classes × 3 fairies × 3 bosses. No dominant combo; hints do not weaken players long-term; fights are not too long; Archer combo not too harsh on hard questions; Knight counter reward matches its risk; Mage opening question not over-weighted; Amulet gives no infinite survival.
