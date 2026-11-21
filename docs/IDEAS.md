# Backlog and flags

Items already in the MVP (see [PRD](PRD.md)) are not repeated. Types: **P** pedagogy · **G** gameplay · **I** infrastructure · **AI** model-based.

## Next (P5)
| Idea | Type | Value |
|---|---|---|
| More boss types and question types (code completion, debugging, ordering, output prediction) | G P | Tests more than recall |
| Local and world bosses; rematch with echoes + hint power-up | G P | A loss becomes a guided retry |
| Fairy alternates: Celestial Flare, Everlasting Radiance, Moment of Clarity (pick one, not all) | G | Variety for Lumi |
| Milestone conversations ("try with less help?"); fairy switching keeps progress | P G | Learner controls help |
| Learning reward cards: pick 1 of 3 (echo, scroll, Tome page, hint charge) | P G | Reward is the next study step |
| Concept fusion: concept A at level N + B → transfer scroll or boss pool | P G | Ideas combine |
| Refundable study-aid tree (hint charges, extra echo slot) | G | No stat skips learning |
| Grimoire mode: open book, page flips | G | Immersion |
| Essence currency, earned-only cosmetics, achievement Memories | G | Optional extras |
| Codex revision history, duplicate detection | P | Shows growth |

## Later (after P7)
| Idea | Type |
|---|---|
| Guiding fairy agent (tools, low autonomy, cites sources, injection-safe) | AI P |
| Intelligent fairy dialogue, cached, capped | AI P |
| Mistake classifier; concept graph; learner model (Elo + FSRS, ~70% target) | AI P |
| Expeditions, world map, study room | G P |
| Community question bank with review | I P |

## Conflicts and calls
| # | Issue | Call |
|---|---|---|
| 1 | Hearts/defeat vs "mistakes are not punishment" | No XP loss on defeat; rematch is a second chance |
| 2 | Hint energy vs "never discourage hints" | Recovery must not block hint levels 1–2 (COMBAT open #3) |
| 3 | Easy repeats as XP source | Diminishing XP; most XP for independent and transfer wins |
| 4 | Personality as a help gate | Assistance logic is separate from personality wording |
| 5 | No-AI oath cannot be enforced | Honor rule only; never tie unique rewards to it |
| 6 | Random boss effects feel unfair | None in MVP; decide after playtests |
| 7 | Gacha, time pressure, endless modes | Rejected |
| 8 | Art volume (world map, rooms, animation) | Later; art is the largest hidden cost |
| 9 | Name: "Python" is a PSF trademark | Check policy and clashes before any public use |
| 10 | Theme direction | Decided 2026-11-21: classic fantasy + sci-fi/physics/astro; ninja/washi dropped. Rank names and colour themes to redo |
| 11 | Hosted model cost | Cheap model first, cache, per-user cap |
| 12 | Asset licences | Every asset needs a `CREDITS.md` line before the alpha |
