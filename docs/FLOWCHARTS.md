# Flowcharts

Mermaid; renders on GitHub.

## 1. Core learning loop
```mermaid
flowchart LR
  Q[Quest step] --> T[Trial]
  T -->|correct| M[Practiced]
  T -->|wrong| E[Why shown] --> R[Echo scheduled]
  R --> T
  M --> B[Boss fight]
  B -->|win| S[Secret Scroll: no help]
  B -->|lose| RM[Rematch with echoes]
  RM --> B
  S -->|independent success| MA[Mastered + Codex highlight]
  S -->|fail| T
```

## 2. Hint ladder
```mermaid
flowchart TD
  A[Question shown] --> H{Hint?}
  H -->|no| L0[Level 0: independent]
  H -->|yes, energy ≥ 1| L1[1 Nudge] --> L2[2 Concept] --> L3[3 Toy example] --> L4[4 Full explanation]
  H -->|yes, fairy recovering| N[Show recovery turns; levels 1-2 stay free]
  L0 --> OUT[Record answer + hintLevel]
  L1 --> OUT
  L2 --> OUT
  L3 --> OUT
  L4 --> OUT
```

## 3. Combat turn
```mermaid
flowchart TD
  S([Start]) --> O[Opening question] --> CO[Class opening ability]
  CO --> PT[Player turn]
  PT --> A{Choose}
  A -->|Answer| V[Validate]
  A -->|Ability| AB[Class or fairy ability]
  A -->|Hint| HE[Spend 1 energy] --> PT
  V --> D[Damage, shield, buffs]
  AB --> D
  D --> BD{Boss HP 0?}
  BD -->|yes| WIN([Win])
  BD -->|no| BA{Boss stunned?}
  BA -->|yes| EN
  BA -->|no| BO[Boss action] --> LC{Lethal?}
  LC -->|no| EN[End of turn: effects, fairy recovery, resonance]
  LC -->|yes| LU{Dawn's Embrace ready?}
  LU -->|yes| L1[Stay at 1 HP, regen] --> EN
  LU -->|no| AM{Chrono Reversal ready?}
  AM -->|yes| L2[50% HP, fairy full + recovering] --> EN
  AM -->|no| LOSE([Defeat → rematch])
  EN --> PT
```

## 4. Content publish (see PIPELINE)
```mermaid
flowchart LR
  A[Author] --> D[Draft] --> C[Auto checks] --> R[Human review] --> P[Publish pack]
  P --> F[Learner report] --> R
```

## 5. Screen map
```mermaid
flowchart TD
  H[Home] --> QU[Quests] --> TR[Trial]
  H --> CX[Codex] 
  H --> BE[Bestiary]
  H --> BS[Boss select] --> LO[Loadout: class + fairy] --> CB[Combat] --> RS[Result: XP, rematch]
  H --> SC[Secret Scrolls]
  H --> ST[Settings: theme, language, assistance]
```
