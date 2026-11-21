# v2 vertical-slice roadmap

Status: **proposal.** Assumes ADR-001 (Godot 4) is approved. Each milestone is a `feat/<topic>` branch off `v2`, squash-merged, with screenshots and numbers in the PR. The next milestone is **M1: proof of spatial navigation**. No combat, no polish before it passes.

## 1. Art-style gate (runs inside M2, on the M1 greybox)

Same scene, same camera, same light; only the player changes.

| | A. Pixel billboard | B. Stylized 3D chibi |
|---|---|---|
| Technique | `AnimatedSprite3D`, one locked pixel density (e.g. 48 px tall), 5 drawn directions + mirroring, shaded material, shadow casting, alpha scissor | Low-poly skinned model, toon/soft-lit material, shared idle/walk clips |
| Closest reference | Ash of Light | WitchSpring (`ref/WS`) |
| Tooling we have | `pxl-pixel-art` skill (code-authored, provenance clear) | Blender MCP (modeling works; rigging/animation by an agent is the risk) |
| Cost per character | ~5 directions × (idle 4 + walk 6) frames | One model + rig; animations reusable across characters |
| Risks | Facing reads poorly at a steep diagonal camera; light/shadow mismatch between flat sprite and 3D world | Rigging/animation quality; looks cheap fast if under-modeled |

Score each on: silhouette readability at gameplay zoom, grounding (contact shadow, feet), facing in 8 directions, lighting cohesion, frame time, and hours to produce one more character. Record screenshots and a 10 s clip of each in `docs/v2/style-gate/`, then lock one in a decision note. **No character or enemy library before the lock.**

**Test run 2026-11-22** ([STYLE-GATE](style-gate/STYLE-GATE.md)): recommendation changed to **B** (rigid-part low-poly chibi first). A's baked light breaks when mirrored and the card reads flat at a steep camera. Pixel art stays for UI, icons and VFX. Awaiting owner decision D-2.

## 2. Milestones

| M | Goal | Deliverable | Acceptance (all must pass) |
|---|---|---|---|
| **M1** | Traversal proof (D2) | `game/` Godot project; greybox original region: path, river, bridge, house, camp/shrine, tree and rock clusters, landmark; capsule player | Walk 60 s through the region; camera elevated three-quarter with smooth follow, no jitter; 8-direction movement relative to the camera, facing, accel/decel; blocked by house, trunks, boulders and deep water; bridge crossable; ≥ 60 fps on the dev PC with the frame-time number recorded |
| **M2** | Style lock + environment (D3a) | Style-gate test (§1); lighting, materials, scatter, depth/occlusion | Decision note with screenshots and frame times; no checkerboard ground, no unstyled primitives; player never permanently hidden behind roof/tree |
| **M3** | Interaction, NPC, visible enemy (D3b) | `Interactable` component; prompt UI; 1 NPC with a quest; 1 shrine inspect; 1 pickup; 1 visible patrolling enemy | Nearest valid target shows TALK / INSPECT / PICK / ENGAGE; one input fires one action; quest flag set by the NPC; trigger rule for the enemy written down |
| **M4** | Encounter → knowledge battle (D4) | GDScript port of the rules; golden-log parity tests; battle arena scene; question panel with a why per option; event-driven presenter | All golden logs match event for event; same seed → same log in-game; presenter computes no damage; telegraph visible before the answer; COMBAT decisions used by the slice are settled in COMBAT.md |
| **M5** | Return, persistence, fail/rematch (D4) | World-state restore; versioned save in `user://`; defeat → rematch with missed items first | Return to the exact pre-battle position; defeated enemy stays defeated; no re-trigger loop; reward granted once; save → quit → relaunch restores player, quest, enemy and attempt records; corrupted save recovers from the last good copy |
| **M6** | Polish, capture, export (D6 subset) | VFX telegraph → burst → aftermath from events; reduced motion; Windows export | PRD v2 §12 gate run by someone other than the builder; clip + screenshots reviewed against references for cohesion (not copying) |

Android export, touch controls and mobile layout are D7, after M6.

## 3. Test plan

| Layer | What | When |
|---|---|---|
| Rules | Golden-log parity (JS oracle → JSON → GDScript); every COMBAT invariant; trial/XP/hint/mastery rules | Every commit, headless |
| Content | Pack validator: unique ids, one correct option, a why per option and per echo option, echo reworded (text differs) | Every pack change |
| World | Scripted-input scene tests: walk into a wall/river and assert position bound; walk across the bridge and assert arrival; enter/exit encounter and assert restored state | Every world change |
| Save | Round-trip, migration from older `schema_version`, truncated/corrupt file recovery | Every save-schema change |
| Visual | Fixed-camera screenshots of 5 landmarks per milestone, compared with the previous milestone | Per milestone |
| Performance | Frame time (avg, 1% low) on the dev PC, later on an Android device; draw calls | M1, M2, M6, D7 |
| Playtest | §12 gate script, 1 independent tester, notes in DEVLOG | M6 |

## 4. What happens right after approval

1. Owner signs off PRD v2 (with DOC-CHANGES §2 re-additions), ADR-001, and decisions in DOC-CHANGES §4–5 (or marks them deferred).
2. Doc commit on `v2` (DOC-CHANGES §3).
3. R1–R2 of the retirement plan (extract questions, golden logs, deprecation banners).
4. Install pinned Godot 4.x, start `feat/m1-traversal`.
