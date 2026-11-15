# Context handed over from the Study Book session (2026-11-15)

Pythimoire is a **standalone** project. It grows out of the user's personal "Study Book", a gamified study grimoire for one university AI course, but it is a separate product. The Study Book stays where it is, as the user's private lab book.

## The user

- A beginner coder in a deep AI course (lectures + labs: prompting, tool calling, ReAct agents, product UX/autonomy, data ingestion/RAG, retrieval and context engineering, evaluation).
- Learns best from "plan in words" hints with real names, scaled to how unfamiliar the topic is. Gets lost on where names come from.
- Cares about: an uncommon fantasy/RPG look (not generic AI style), smooth performance, phone + laptop use, and saving Claude usage (Pro plan, weekly quota).
- Native language Vietnamese; product docs so far are in English.

## Source briefs (read first)

- `docs/source/Pythimoire TBA.docx`: the user's master feature and development spec (vision, existing features, planned features).
- `docs/source/Grimoire of AI.docx`: the short app brief written for friends' feedback.
- `docs/source/Potential update.docx`: same text as the master spec at the time of reading (2026-11-15); re-diff if it is edited.
- Build lessons from a third-party game are in `docs/reference-study-wuwa-survival.md`; they are folded into `PIPELINE.md`.
- Extract their text with Python (`zipfile` + the `w:t` runs of `word/document.xml`); no extra packages are needed.

## What the prototype (Study Book) already proves

The prototype is at `C:\Users\Sakuya\Documents\Vinuni Project\study-book\`. It is a reference only: read it, never edit it.
- **Architecture:** markdown/JSON sources → a Python build (`build_book.py`, stdlib only) → one self-contained HTML page (`template.html` + inlined `marked.js`). There is a local sync server (`serve.py`: ticks written back into .md, XP in `state.json`) and a hosted private copy on claude.ai (a Claude Artifact with a db store). A 6-hour scheduled sync (`cloud_sync.py`) moves data between them.
- **Built features:**
  - Trials: multiple choice with a "why" per option, and reworded "echoes" for spaced review.
  - Quests: checklists. Oracle (Q&A) and Tomes (notes), with a quick-read pop-up.
  - Bestiary: recurring mistakes shown as monsters with HP.
  - Codex: a names dictionary, with dotted names explained part by part, "given vs to-write" lists, and user-editable entries synced back to a file.
  - Hiden: secret scrolls that re-skin a whole lab on a new topic, timed, with a no-AI oath for code.
  - XP, ranks 見習い → 秘伝守, a level-up toast, EN/VI interface, themes (Washi/Sumi/Parchment), sakura/snow effects, ninja art.
  - Merge-safe sync: newest answer per question, ticks with untick timestamps, reset epochs, short hashed keys sized for about 45 labs within the 256 KB record limit.
  - Local-model drafting: `local_draft.py`. An AST-based Codex skeleton, plus echoes and Codex text drafted by a local ghost-infer LLM (OpenAI-compatible, `127.0.0.1:8080`) and marked as drafts until reviewed.
- **Scale today:** about 200 trials with echoes, 18 foes, 9 labs, about 300 Codex entries. All content is personal and tied to one course; it must not ship publicly.

## Decisions already made (keep unless the user changes them)

- **Three content layers:** core (general knowledge, openly licensed or self-written) · applied (lab ideas phrased generally) · personal/specialized (a private overlay). Course materials are not licensed for redistribution, so the public product uses only core and applied content.
- **Data-driven engine, nothing hardcoded:** bosses, battle numbers, events and question pools live in data files. Content is separate from the engine so it can be packaged or open-sourced later.
- **Every question carries labels:** concept IDs (with prerequisites), learning objective, difficulty, thinking level, source, language, version, author, review status.
- **Boss mode (planned):**
  - Local bosses (one lab or monster) and world bosses (mixed). Boss HP = number of questions; the player has 3 hearts.
  - XP scales with boss size, local vs world tier, and the question pool, plus flawless and 会心 critical bonuses.
  - A lost fight leads to a rematch that includes echoes of the missed questions. It can trigger a capped random "boss heals" event ("Power of Friendship", "Last Dance"), and gives the player a hint power-up. A won rematch earns a "lesson remembered" bonus. Rewards are TBA, cosmetic only.
- **Grimoire mode (planned):** an open book on a table; pages flip between battle rounds; the sidebar is the game menu. Study pages keep vertical scrolling.
- **UI style:** original. Inspired by pixel-RPG panels (cards, stat blocks, HP bars, floating damage) but rendered in washi paper and ink with seal stamps. An optional Pixel theme; sounds off by default.
- **Deep-AI roadmap, in order:**
  1. Hybrid semantic search.
  2. A grounded RAG question generator; existing questions double as a retrieval benchmark.
  3. A question-quality check (LLM-as-judge plus self-consistency).
  4. A learner model (Elo/IRT plus FSRS, targeting about 70% success).
  5. A guiding fairy agent: ReAct with tools, low autonomy, cites its sources, injection-safe.
  6. Then: a mistake classifier, a concept graph, cheap-model-first routing, and an evaluation harness.
- **Community version (later):** a contribution and review workflow, anonymized answer data for calibration, and an opt-in progress-event format (`{student, lab, checkpoint, passed, time}`) through which a learner's own coding agent reports lab progress.
- **Money:** experience first. If it is monetized later: a free core with paid extras (cosmetics, the AI fairy). The fairy has a real per-user model cost.
- **Prior art to position against:** CodeCombat, Codédex, Duolingo. The niche is RPG + deep AI engineering + agent-linked progress + learning from real mistakes.

## Constraints

- Keep Claude usage low: Python does mechanical work; local models draft; Claude reviews and does the hard reasoning.
- Never publish the user's personal or course content, IDs, emails or keys.
