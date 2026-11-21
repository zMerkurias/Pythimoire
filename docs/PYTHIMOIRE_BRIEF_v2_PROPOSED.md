# Pythimoire — Game Brief v2 (PROPOSED PIVOT)

> Status: PROPOSED. Supersedes the *product-direction* sections of the original BRIEF only after owner approval. Preserve the original BRIEF in version control.

## One-line pitch
A navigable, stylized 2.5D fantasy-science RPG in which exploring a living world leads to quests and visible encounters, while learning and independently applying real technical concepts powers deterministic, turn-based battles and character progression.

## North star
**Game-first experience; learning-driven mechanics.** Pythimoire must *feel* like a game before users open a question card. It must nevertheless teach competently: educational clarity, accessibility, feedback and mastery evidence are non-negotiable. Neither game polish nor educational rigor should be treated as disposable decoration.

## Player fantasy
Explore original fantasy-science regions, discover landmarks, meet NPCs and fairies, collect knowledge, approach visible enemies, overcome them by answering and applying what you learn, and fill a grimoire that reflects demonstrable understanding.

## Pillars
1. **A world you inhabit.** Real navigable space, not a menu map, flat battle backdrop or decorative diorama.
2. **Knowledge becomes action.** Correct reasoning drives attacks, shielding, abilities and progress; no reflex-based hack-and-slash combat.
3. **Mistakes teach rather than punish learning.** Every option explains why; helpful hints are available; losing creates a useful retry; no XP loss, streak fear or speed bonuses.
4. **Short, rewarding exploration loops.** The player can always locate the next meaningful action; no vast empty world or compulsory wandering between repeated questions.
5. **A coherent artistic identity.** Elevated three-quarter camera; stylized three-dimensional world, painterly low-poly terrain and lighting; readable character style chosen and locked by a visual test. Ash of Light informs atmosphere and effects; WitchSpring informs world readability, navigation and exploration-to-turn-based flow. Original assets only.
6. **Accessible study whenever needed.** The world immerses but never blocks learning: quests, trial review and Codex remain accessible through deliberate shortcuts, pause panels or an optional focused study view.

## Primary loop
Enter region → walk/explore → meet NPC / discover quest, shrine or enemy → read/solve a trial → initiate or continue a turn-based encounter → process knowledge-powered actions and boss telegraphs → gain rewards, record echoes/mastery → return to the exact world state → progress to the next landmark.

## Visual target
- A genuinely spatial, navigable 2.5D world: 3D terrain/props, camera elevated and diagonally oriented, player moves in world coordinates.
- Multi-layer natural ground, terrain edges, bridges, river/water, vegetation, landmark architecture, meaningful paths, warm lighting, coherent shadows and restrained VFX.
- **Art-style decision gate:** evaluate (A) pixel sprites integrated into a 3D world (Ash of Light-adjacent technique) versus (B) stylized small/chibi 3D characters (WitchSpring-adjacent technique), using the same scene. Select ONE production direction based on readability, cost, visual cohesion and PC/mobile performance. Never mix incompatible pixel densities or model styles arbitrarily.
- Clear, context-sensitive interaction prompts; modest HUD; readable combat overlays and mobile-friendly study cards.
- VFX use telegraph → burst → persistent aftermath, triggered from battle events, not from guessed UI logic.

## Product/platform direction
Preferred target for evaluation: one Godot 4 project for Windows PC and Android, with iOS later if feasible. This is **an architecture hypothesis, not an approved migration**. Compare against retaining the existing pure JS engine with a spatial renderer before destructive changes. Content should remain portable through versioned JSON and schemas; data migrations and reproducible seeded combat tests are required.

## First release (vertical slice, not full game)
One original small meadow/forest settlement region; one player; an NPC/quest giver; a shrine/interactive object; one visible enemy and one knowledge-driven turn-based encounter; a working return-to-world; a small, curated set of properly explained questions; persistent progress; polished camera, collision, lighting and atmosphere. All major interactions must work, not merely appear in screenshots.

## Later, not first slice
Many regions, mounts, companion AI, large quest trees, procedural open world, advanced crafting, equipment/stat bloat, multiplayer, adaptive AI, payment features. Three classes/three fairies and full mastery/bestiary depth remain roadmap goals and should not be accidentally erased; stage their delivery explicitly.

## Quality bar
The scene must pass *both* functional tests (movement, encounter, combat determinism, save/restore) and visual/play-feel checks (camera, sprite scale, silhouette, lighting, scene density, readable UI). Compilation alone is not done.

## Reference boundaries
Ash of Light and WitchSpring are **study references**, not source assets. No copied maps, characters, screenshots, music, shaders, names, code or copyrighted artwork. Track asset sources and license conditions.
