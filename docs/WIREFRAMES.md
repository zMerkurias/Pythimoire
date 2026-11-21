# Wireframes

Low-fidelity, mobile-first (portrait). Desktop widens the same blocks. Labels are English; every string is a locale key.

## Home
```
┌──────────────────────────┐
│ Novice  Lv 3   ▓▓▓░ XP   │
├──────────────────────────┤
│ ▶ Continue: Quest 2/5    │
│ ┌────────┐ ┌────────┐    │
│ │ Quests │ │ Trials │    │
│ └────────┘ └────────┘    │
│ ┌────────┐ ┌────────┐    │
│ │ Codex  │ │ Bosses │    │  ← locked systems show a seal
│ └────────┘ └────────┘    │
│ Echoes due: 4            │
└──────────────────────────┘
```

## Trial
```
┌──────────────────────────┐
│ Trial 3/8        [Report]│
│ Question text…           │
│ ( ) A  ( ) B  ( ) C  ( ) D│
│ [Hint 🧚 ●●○]  [Submit]  │
├──────────────────────────┤
│ After submit: why for     │
│ every option, ✓ / ✗      │
│ [Open Tome] [Next]       │
└──────────────────────────┘
```

## Loadout (before a boss)
```
┌──────────────────────────┐
│ Boss: Iron Golem         │
│ Tests: consistency       │
│ Class  [Knight|Mage|Archer]
│  ability summary         │
│ Fairy  [Lumi|Tsubaki|Noctis]
│  ability summary         │
│ Amulet  ◐ charging       │
│        [ Begin ]         │
└──────────────────────────┘
```

## Combat
```
┌──────────────────────────┐
│ BOSS  Iron Golem  ♥♥♥♥♥♥ │
│ Telegraph: "Heavy strike"│
├──────────────────────────┤
│        [boss art]        │
│        [player art]      │
│ HP ♥♥♥♥  Shield ◆◆       │
│ Combo ×2  (Archer)       │
├──────────────────────────┤
│ Question…                │
│ ( ) A  ( ) B  ( ) C      │
├──────────────────────────┤
│ 🧚 Lumi ●●○  ready       │
│ [Hint] [Ability] [Answer]│
│ ◐ Amulet (no numbers)    │
├──────────────────────────┤
│ Log: Correct → 2 dmg…    │
└──────────────────────────┘
```
Fairy recovering state: `🧚 Lumi ○○○  recovering: 3 turns`; Ability disabled, Hint levels 1–2 still enabled.

## Result
```
┌──────────────────────────┐
│ Victory / Try again      │
│ XP +120   Hints used: 1  │
│ Missed: 2 → [Rematch]    │
│ Learned: Concept X ◐ Practiced
│ [Add to Codex] [Scroll]  │
└──────────────────────────┘
```

## Codex
```
┌──────────────────────────┐
│ [Search…]  [Highlights|All]
│ ★ Boolean indexing  ◐    │
│   List comprehension ●   │
│ Entry: text, links to    │
│ quests, questions, Tomes │
│ [Edit]  [History]        │
└──────────────────────────┘
```
Mastery marks: ○ discovered · ◔ studied · ◐ practiced · ● mastered.

## Bestiary
```
┌──────────────────────────┐
│ Foe: "List vs Series"    │
│ HP ▓▓░░  linked: 5 Qs    │
│ [Fight with linked Qs]   │
└──────────────────────────┘
```

## Settings
Theme (TBD) · Language (EN · VI) · Assistance frequency · Fairy · Reduced motion · Sound (off) · Export / Import.
