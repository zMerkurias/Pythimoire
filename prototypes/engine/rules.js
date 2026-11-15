// XP and rank rules. Every number comes from pack.rules; nothing is hardcoded here.

export function rankFor(xp, ranks) {
  let current = ranks[0];
  for (const r of ranks) if (xp >= r.xp) current = r;
  return current;
}

export function nextRank(xp, ranks) {
  return ranks.find((r) => r.xp > xp) ?? null;
}

export function trialXp(rules, { correct, hintLevel, repeat, echo }) {
  if (!correct) return rules.effortXp;
  const table = rules.trialXp;
  let xp = table[Math.min(hintLevel, table.length - 1)];
  // Anti-farm: a question you already got right pays less, unless it is a due echo.
  if (repeat && !echo) xp = Math.max(1, Math.floor(xp * rules.repeatFactor));
  if (echo) xp += rules.echoBonus;
  return xp;
}

// Mutates the given (already cloned) progress object; returns events to emit.
export function applyXp(progress, ranks, amount) {
  const before = rankFor(progress.xp, ranks);
  progress.xp += amount;
  const after = rankFor(progress.xp, ranks);
  return before.id !== after.id ? [{ type: 'rank_up', rank: after }] : [];
}
