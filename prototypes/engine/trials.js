// Trials: multiple choice with a "why" per option, and reworded echoes for missed questions.
import { trialXp, applyXp } from './rules.js';

export function resolveQuestion(pack, { id, echo }) {
  const base = pack.trials.find((q) => q.id === id);
  if (!base) throw new Error(`Unknown trial: ${id}`);
  if (echo && base.echo) {
    return { base, echo: true, q: { ...base, ...base.echo, hints: base.echo.hints ?? base.hints } };
  }
  return { base, echo: false, q: base };
}

export function grade(q, choiceId) {
  return { correct: choiceId === q.answer, choiceId, answerId: q.answer };
}

// Due echoes first; then the least-practised question, with a little randomness to break ties.
export function pickNext(pack, progress, { exclude, rng = Math.random } = {}) {
  const due = progress.echoQueue.find((id) => id !== exclude);
  if (due) return { id: due, echo: true };
  const score = (q) => {
    const s = progress.seen[q.id];
    const base = s ? 1 + (s.independent ? 2 : 0) + s.tries * 0.1 : 0;
    return base + rng() * 0.5;
  };
  const candidates = pack.trials.filter((q) => q.id !== exclude);
  let best = candidates[0];
  let bestScore = score(best);
  for (const q of candidates.slice(1)) {
    const s = score(q);
    if (s < bestScore) [best, bestScore] = [q, s];
  }
  return { id: best.id, echo: false };
}

// Pure: returns a new progress object, the XP gained and events to emit.
export function recordTrial(progress, rules, { id, correct, hintLevel, echo }) {
  const p = structuredClone(progress);
  const prev = p.seen[id];
  const xp = trialXp(rules, { correct, hintLevel, repeat: !!prev?.correct, echo });

  const s = (p.seen[id] ??= { tries: 0, correct: false, independent: false, maxHint: 0 });
  s.tries += 1;
  s.maxHint = Math.max(s.maxHint, hintLevel);
  if (correct) {
    s.correct = true;
    if (hintLevel === 0) s.independent = true; // mastery needs an unassisted success
  }

  p.stats.answered += 1;
  if (correct) hintLevel === 0 ? (p.stats.independent += 1) : (p.stats.assisted += 1);

  if (!correct && !p.echoQueue.includes(id)) p.echoQueue.push(id);
  if (correct && echo) p.echoQueue = p.echoQueue.filter((x) => x !== id);

  const events = applyXp(p, rules.ranks, xp);
  return { progress: p, xp, events };
}

export function noteMiss(progress, id) {
  const p = structuredClone(progress);
  if (!p.echoQueue.includes(id)) p.echoQueue.push(id);
  return p;
}
