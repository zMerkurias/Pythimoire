# Claude Code instruction — Pythimoire product pivot (do not skip)

You are working inside the ACTUAL Pythimoire repository. The owner is correcting the product direction. The prior static side-view browser demo is off-track. The desired product is a navigable diagonal-camera stylized 2.5D fantasy-science RPG inspired by the *type* of spatial exploration in WitchSpring and the diorama atmosphere in Ash of Light. Knowledge-driven, deterministic turn-based battles remain Pythimoire's original core mechanic. Do not copy either reference game's intellectual property.

Read `PYTHIMOIRE_BRIEF_v2_PROPOSED.md` and `PYTHIMOIRE_PRD_v2_PROPOSED.md` (provided by the owner), and read all existing BRIEF, PRD, COMBAT, FLOWCHARTS, WIREFRAMES, PIPELINE, REFERENCE-ash-of-light, IDEAS, WORKFLOW, DEVLOG and relevant code. The new docs are DRAFTS until the owner confirms them; do not pretend that unapproved options are final.

## The non-negotiable misunderstanding to correct
**A flat side-view stage with a boss and a question form is NOT the requested game.** Neither is a 2D painted backdrop with floating sprites or a home screen that links to quiz panels. The player must physically traverse an original, connected scene; camera must follow; world objects have depth/collision; NPC and enemies are present in world coordinates. Entering an encounter switches to real deterministic knowledge-based turn combat, then returns to the same world state. The experience should feel game-first, learning-powered — not quiz-first with decoration.

## Step 0 — preserve and audit (safe)
1. Inspect `git status`, branch, diffs and running processes. Do not assume changes belong to the current session.
2. Inventory existing code into reusable pure logic, reusable tests/fixtures/content, shared systems, demo-only presentation, documents and assets.
3. Capture the demo's current state for comparison and identify which parts are genuinely implemented versus mocked. It is not the visual target.
4. Establish a reversible Git checkpoint/branch or equivalent approved backup before any removal. NEVER force push, wipe uncommitted work, blindly delete directories or overwrite other branches.
5. Produce a brief mapping: old demo modules → preserve / port / replace / archive, with rationale. Do not keep improving the off-track demo merely because tests pass.

## Step 1 — revise product documents coherently
Using the provided v2 drafts as the target, propose edits to BRIEF, PRD, PIPELINE, FLOWCHARTS, WIREFRAMES, IDEAS, WORKFLOW and CLAUDE.md. Reconcile conflicting requirements:
- Original PRD says world map is out of MVP; v2 requires one navigable region in first vertical slice.
- Original BRIEF says learning first/RPG second; v2 says game-first experience with learning-driven mechanics and educational correctness.
- Previous reference plan recommended a static 2.5D battle plate; v2 requires true navigable spatial presentation.
- Previous pipeline starts with content/quiz modules; v2 starts with a proof-of-traversal and then an integrated knowledge encounter.
- Existing mobile/PWA target is a technology decision, not a permanent product identity.
- Original COMBAT logic and educational invariants remain valid unless explicitly revised and tested.
Produce a concise old→new requirement mapping; retain original history in git. Identify unresolved decisions; do not quietly invent answers.

## Step 2 — decide engine for the new product, not the legacy demo
Inspect the *actual amount and quality of reusable JS code*. Compare:
A) Godot 4, one GDScript-based native project for Windows PC and Android (iOS later); and
B) existing PWA with a genuine 3D renderer such as Three.js, optionally packaged with Capacitor.
Consider true 3D navigation, animated sprites/chibi models, collisions, lighting, collision/scene tooling, heavy text/code-question UI, offline content, mobile UX/performance, save/data migrations, test portability and total implementation effort.
Initial preference if traversal is the confirmed primary experience: Godot 4 for one PC+mobile engine. Do not claim that pure browser JS modules simply plug into Godot: plan a deterministic logic port and reuse JSON fixture tests. Record the recommendation as an Architecture Decision Record and flag owner signoff before full migration.

## Step 3 — visual style gate
Create a small technically honest style comparison: 3D low-poly/painterly river meadow environment and elevated diagonal camera, with either (A) consistent pixel sprite/billboard character or (B) cohesive stylized 3D chibi character. Ground character to scene with a shadow, correct facing, occlusion and matching color/light treatment. Explain tradeoffs and pick a recommended approach. No mass art production before style lock. Do not reproduce reference maps or characters.

## Step 4 — plan an actually playable, spatial vertical slice
Single small original region with a path, river/crossing, house/camp, shrine, trees/grass/rocks and landmark. Implement in small reversible milestones:
1. Camera, free 8-direction movement, facing, collision, terrain and stable frame rate.
2. Environment lighting/materials, detail and depth; art style lock.
3. Contextual interaction, one NPC/quest and a visible overworld enemy.
4. Enemy encounter handoff to genuine deterministic knowledge battle with one curated question set.
5. Correct battle result → world return, persistence, fail/rematch and basic UI.
6. Visual polish, screen capture, performance assessment and platform export tests.
No hacked-together static side-view 'demo' as substitute. No massive open world, complex mounts, crafting or miscellaneous RPG mechanics.

## Step 5 — gameplay/learning integrity
- Preserve correct-answer validation, authored explanation for EVERY answer choice, hint ladder, Echo/Mastery rules, fairy and class identities, Amulet order and seeded deterministic battle state as defined in COMBAT/PRD.
- Resolve the 8 original COMBAT open decisions explicitly; do not hide arbitrary assumptions in code.
- UI does not decide damage or ability triggers. The presentation subscribes to state/events and animates telegraph → action → burst → aftermath.
- Avoid compulsory aimless walking between study tasks: add intentional study/quest access while keeping world navigation central.
- Keep content text and code readable on PC and later mobile.

## Step 6 — retire the old demo safely
The owner considers the previous side-view browser demo visually off-target and does not want further feature work spent polishing it. Once audit/checkpoint are complete and the owner has approved replacement scope, deprecate the old demo entrypoint and migrate/preserve the reusable deterministic engine/tests/fixtures. Remove obsolete demo-only rendering code in a separately reviewed change. Leave a traceable commit and change list. Never trash the entire project or silently discard code/data.

## Verification and deliverables
- Documented repository findings and assumptions, not claims about files you have not read.
- Updated BRIEF/PRD and impacted docs in a focused change after owner approval.
- Engine decision with migration matrix (or an explicit unresolved choice).
- Visual style decision and image/video comparison.
- Reversible plan to retire old demo, mapping which code/tests/fixtures survive.
- Milestone acceptance criteria and test plan including real playtest, screenshots, frame-rate measurements and save/reload tests.
- Prioritized next implementation, but do NOT automatically rewrite the entire engine or delete folders from this instruction alone.

**Stop after the audit, doc-diff proposal, demo disposition and technical recommendation. Ask for owner authorization before destructive operations, engine migration or wholesale implementation.**
