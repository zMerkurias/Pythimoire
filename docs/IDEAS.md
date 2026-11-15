# Pythimoire ideas

Merged from the master spec (**S**), the friends brief (**B**), the Study Book hand-over (**C**) and the WuWa Survival reference study (**R**, see `reference-study-wuwa-survival.md`). Duplicates are folded into one line.

**Type:** **P** = pedagogy (helps learning) · **G** = gameplay (motivation, feel) · **I** = infrastructure · **AI** = AI feature (also pedagogy, but costs model time). **Built** = already works in the prototype and only needs porting.

## Must-have for MVP (closed alpha)

| Idea | Src | Type | Learning value |
|---|---|---|---|
| Trials: multiple choice, a "why" for every option (Built) | S B C | P | Wrong answers teach instead of just scoring |
| Echo questions: reworded repeats, missed ones first (Built) | S B C | P | Spaced retrieval of the idea, not the wording |
| Quests: lab checklists with XP (Built) | S B C | P G | Big tasks become small, doable steps |
| Oracle and Tomes with quick-read pop-up (Built) | S B C | P | Explanations without leaving the task |
| Bestiary: recurring mistakes as foes with HP (Built) | S B C | P G | Makes a misconception visible and a clear goal |
| Secret Scrolls: same lab, new topic, no-AI oath (Built) | S B C | P | Tests transfer, not recall of one solution |
| Curated Codex: archive + small highlight set, topics, links to labs/questions | S C | P | Keeps key names findable; fixes the "too much" problem |
| Dotted names explained part by part; given vs to-write lists (Built) | C | P | Shows where a name comes from (your main sticking point) |
| Chronicle: log of meaningful learning events | S | P | Lets you see your own progress and patterns |
| Mastery states: discovered → studied → practiced → mastered | S | P | Mastery needs proof of use, not a note |
| Hint ladder, levels 0–4, authored text hints | S | P | Help without giving the answer away |
| Assistance tracked apart from mastery | S | P | A helped win counts as progress, not as mastery |
| XP and ranks 見習い → 秘伝守, level-up toast (Built), anti-farm rules | S B C | G | Rewards effort; anti-farm keeps it honest |
| Labelled question schema (concepts, prerequisites, difficulty, source, status…) | C | I | Makes every later adaptive feature possible |
| Three content layers + private overlay | S B C | I | Public product stays legal; your course stays private |
| Data-driven engine, no hardcoded content | C | I | New subjects without code changes |
| Local-model drafting + AST code facts (Built) | S B C | I | More practice material at no cost |
| Offline PWA, merge-safe sync (Built logic), export/import | S B C | I | Study anywhere on phone or laptop |
| Invite-only access for the closed alpha | user | I | Safe testing with friends |
| "Report this question" button + version tracking | S | P I | Wrong content gets fixed fast |
| No streak penalties; short and long sessions both count | S | P | Breaks do not punish; less anxiety |
| Staged unlock of systems (start with Quests, Trials, Codex) | S | P | Beginners are not overloaded |
| Original washi-and-ink UI, themes, EN/VI interface (Built) | B C | G | Pleasant, distinct, usable in your first language |
| Event bus, locale keys, asset `CREDITS.md`, `?dev=1` switches (reference study) | R | I | Cheap to add early; Chronicle, translation and licence checks come almost free |
| Save safety: backup copy, recovery notice, sanitized loads (reference study) | R | I | No lost progress for testers |
| First-use tutorial spotlight per unlocked system (reference study) | R | P | Staged unlock without a wall of text |

## Next (after the alpha shell works)

| Idea | Src | Type | Learning value |
|---|---|---|---|
| Local and world bosses: HP = questions, 3 hearts | S B C | G P | Checks that you can join concepts under light pressure |
| Rematch with echoes of missed questions + hint power-up; "lesson remembered" bonus | S B C | P G | A loss becomes a guided second try |
| Flawless and 会心 critical XP bonuses; XP by boss size and tier | C | G | Rewards accuracy over speed |
| Grimoire mode: open book, page flips, sidebar battle menu | S B C | G | Immersion only; no learning value on its own |
| Three fairies (Lumi, Tsubaki, Noctis): static + template lines | S | G | Friendly guide; style choice keeps people coming back |
| Assistance controller apart from personality renderer | S | P | Personality never changes how much help you get |
| Milestone conversations ("try with less help?") | S | P | Learner chooses to fade support |
| Fairy switching with handover; progress belongs to the learner | S | G | Freedom without losing history |
| Fairy Memory: a few milestone events, stored locally | S | P G | Reminds you of difficulties you have beaten |
| Codex revision history, duplicate detection | S | P | Shows how your understanding grew |
| Achievement Memories (first boss, first independent lab…) | S | G P | Celebrates real milestones, not grind |
| Essence currency + earned-only cosmetics | S | G | Fun extras kept apart from learning |
| Learner model: Elo + FSRS, ~70% success target | S B C | AI P | Right difficulty at the right time |
| Eval harness: fixed gold set, metrics by date | S B C | AI I | Keeps every AI feature honest |
| Hybrid search: keyword, then embeddings + rerank | S B C | AI P | Find a concept by meaning |
| Grounded question generator (authoring side) + quality check | S B C | AI P | More checked questions, tied to sources |
| Concept graph from prerequisite labels | S B C | P | Shows *why* you are stuck |
| Optional Pixel theme; sounds off by default | C | G | Taste only |
| Mobile app build (Capacitor wrap) | user | I | Real phone app from the same code |
| Learning reward cards: pick 1 of 3 (echo, scroll, Tome page, hint charge), weighted by need (reference study) | R | P G | Reward is the next useful study step |
| Concept fusion: concept A at level N + B → transfer scroll / boss pool (reference study) | R | P G | Teaches that ideas combine |
| Boss phases in data, scaled by question tier, not the clock (reference study) | R | G P | Pressure without a timer |
| Refundable study-aid tree (hint charges, echo slot) (reference study) | R | G | Choices never feel wrong; no stat skips learning |
| Safe update: fall back to cached version after 2 failed starts (reference study) | R | I | A bad release cannot lock testers out |

## Later (after validation, P6)

| Idea | Src | Type | Learning value |
|---|---|---|---|
| Guiding fairy agent: ReAct + tools, low autonomy, cites sources, injection-safe | S B C | AI P | Personal tutoring on your own notes and mistakes |
| Intelligent fairy dialogue (hosted model, cached, cooldowns) | S | AI P | Explanations fitted to your exact error |
| Toy/mock example hints made by a model | S | AI P | A worked example you must adapt |
| Mistake classifier (embeddings + nearest neighbour) | S B C | AI P | Sorts errors into the right misconception |
| Expeditions and world map (Python Village … Evaluation Tower) | S | G P | Map shows prerequisite order |
| Fairy outfits, wings, animations; study room and fairy bedroom | S | G | Cosmetic only |
| Community question bank with review workflow | B C | I P | More content; learners learn by writing questions |
| Anonymized answer data for IRT calibration | C | AI | Better difficulty estimates (needs many users) |
| Agent-linked progress events `{student, lab, checkpoint, passed, time}` | B C | I P | Lab progress counted from real coding work |
| Licensed course packs through course partners | S | I | Official content for a course |
| Money: free core + cosmetics / supporter / paid AI help | S B C | — | None; pays for running costs |

## Conflicts and cost flags

| # | Issue | Why it matters | Suggested call |
|---|---|---|---|
| 1 | **Ads** vs offline-first, focus and privacy | Ads need network, tracking and an ad SDK; they break study flow | Drop ads. If money is ever needed: supporter purchase or cosmetics |
| 2 | **Ad-free vouchers** | Need accounts, payments and tax handling | Too costly for a solo beginner; drop with ads |
| 3 | **Tsundere / cold fairies** vs "never withhold help" | Personality could feel like a gate on help | Assistance controller decides help; personality only changes wording (already in spec) |
| 4 | **Hearts and defeat** vs "mistakes are not punishment" | Losing may stress beginners | No XP loss on defeat; rematch framed as a second chance |
| 5 | **Random "boss heals" events** | Random setbacks feel unfair and add stress | Keep capped and rare, or cut; decide in P4 playtests |
| 6 | **XP per trial** vs anti-farm | Easy repeats become the best XP source | Diminishing XP on repeats; most XP for independent and transfer wins |
| 7 | **IRT and the 70% target** with one learner | IRT needs many learners' answers | Elo + FSRS first; IRT only with community data |
| 8 | **Auto-captured Codex** vs curated Codex | AST fills the Codex with noise (today's problem) | AST feeds the archive only; highlight set is chosen by rules + you |
| 9 | **No-AI oath** cannot be enforced | Honor-based only | Keep as an honor rule; never tie unique rewards to it |
| 10 | **Fairy agent cost** | Real per-user model cost; prompt-injection risk | Later, with cheap-model-first, caching, per-user caps |
| 11 | **World map, study rooms, animations** | Large art and UI work | Later; art assets are the biggest hidden cost |
| 12 | **Community platform** | Moderation, accounts, licensing of user content | Only after P6 and a license decision |
| 13 | **Naming** | Brief says "Grimoire of AI", spec says "Pythimoire"; "Python" is a PSF trademark | Use Pythimoire; check PSF trademark policy and name clashes before any public use |
| 14 | **Prototype art and assets** | Ninja art and other assets may not be cleared for sharing | Check each asset's license before the alpha; replace if unsure |
| 16 | **Village hub, gacha** (reference study) | Gacha pulls conflict with earned-only cosmetics and no-pressure rules | Skip gacha; village/study room only after P6 |
| 15 | **Ninja + Japanese ranks + European grimoire/fairy** | Mixed theme can look unplanned | Fine if deliberate; settle one art direction in P4 |
