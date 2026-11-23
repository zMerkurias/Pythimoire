# Owner vision clarification — 2026-11-22

Status: working record of owner clarifications, not a finalized PRD or implementation authorization. Preserve existing documents and code; reconcile conflicts with the owner before changing canonical rules.

## World and presentation

- A navigable fantasy RPG with towns and zones, exploration, quests, interactions and visible enemies. Python learning is integrated into combat, progression and longer practical activities.
- WitchSpring is a reference for world-building and camera, not a mandate for 3D chibi characters. Ash of Light and the owner's other visual references inform the desired pixel-art look: recognizable, readable characters and an atmospheric world with depth. Exact camera angle and 2D/3D implementation remain open.
- Combat ordinarily takes place in the same world setting where the enemy was encountered. Show the question, four answers, hints and skills in the combat UI. The camera may change when useful. Separate screens or arenas remain possible later, not the default.
- Pause new demo/spike implementation until the owner gives a specific task. First reconcile the vision, documents and decisions with the owner. Do not treat past recommendations as approved.

## Combat clarification from owner

- Turn-based: player acts first, then enemy; opening question triggers each class's preemptive strike effect on a correct answer.
- On an enemy attack turn, a correct answer blocks and takes 0.5x damage; a wrong answer takes 1x damage.
- On a player attack turn, a correct answer hits and a wrong answer misses. Continue alternating as appropriate.
- Skills are intended to integrate with combat, but their full rules are not settled. Preserve existing class/fairy/amulet material for review; do not invent final rules.
- Owner floated a possible 120-second thinking limit, after which an impatient boss attacks. This is an idea for consideration, not an approved timer rule; timing, accessibility, pause, hints and timeout outcomes remain open.

## Progression and labs

- Correct answers and defeating enemies contribute to EXP and progression. Mastery, knowledge unlocks, new zones and costumes are intended possibilities; their dependencies and exact rules remain open.
- Longer multi-step labs are represented through alchemy/crafting and recipes, with presentation potentially varying by class (e.g., forging or potions). Successful labs can grant substantial EXP and other rewards; exact grading and rewards remain open.
- The examples above convey direction and are not an exhaustive feature list or a promise about initial release scope.

## Reconciliation required

- `docs/COMBAT.md` currently describes a player answer followed by boss action, but does not explicitly specify a separate answer on enemy turns or the 0.5x/1x block rule. Compare with source and code before revising; do not assume they already implement the owner's clarification.
- `docs/COMBAT.md` says no timer bonuses; `CLAUDE.md` says no timers. The optional timeout idea needs a decision and explicit document changes before implementation.
- The current D-2 recommendation for 3D chibi and D-3 recommendation for a separate arena do not reflect the owner's clarification. Do not tick or apply those recommendations as written; revise the checklist for discussion.
- Prior proposed briefs prescribe low-poly terrain and a pixel-versus-chibi A/B gate. Revisit these assumptions; the owner has specified a pixel-led visual direction but has not chosen a technical rendering approach.
- Keep prior decisions and unreviewed rules traceable. EXP versus evidence of mastery, skills, question timing, engine choice and first-release scope require further discussion.
