// Boss fights. HP = number of questions in the pool; the player has hearts.
// A loss costs no XP: the rematch puts missed questions first, as echoes, with more hint scrolls.

export function startBoss(def, rules, { attempt = 1, missed = [] } = {}) {
  const b = rules.boss;
  const queue = [
    ...missed.map((id) => ({ id, echo: true })),
    ...def.pool.filter((id) => !missed.includes(id)).map((id) => ({ id, echo: false })),
  ];
  return {
    bossId: def.id,
    attempt,
    maxHp: def.pool.length,
    hp: def.pool.length,
    maxHearts: b.hearts,
    hearts: b.hearts,
    queue,
    cursor: 0,
    missed: [],
    hintCharges: attempt > 1 ? b.rematchHintCharges : b.hintCharges,
    crits: 0,
    flawless: true,
    status: 'fight', // fight | won | lost
  };
}

export function currentTurn(state) {
  return state.queue[state.cursor] ?? null;
}

export function spendHint(state) {
  if (state.hintCharges <= 0) return null;
  return { ...state, hintCharges: state.hintCharges - 1 };
}

export function answerBoss(state, { correct, hintLevel }) {
  const s = structuredClone(state);
  const turn = s.queue[s.cursor];
  let fx;
  if (correct) {
    const crit = hintLevel === 0; // 会心: an unassisted hit
    s.hp -= 1;
    if (crit) s.crits += 1;
    fx = { type: crit ? 'crit' : 'hit', dmg: 1 };
  } else {
    s.hearts -= 1;
    s.flawless = false;
    if (!s.missed.includes(turn.id)) s.missed.push(turn.id);
    s.queue.push({ id: turn.id, echo: true }); // it comes back reworded later in the fight
    fx = { type: 'hurt' };
  }
  s.cursor += 1;
  if (s.hp <= 0) s.status = 'won';
  else if (s.hearts <= 0) s.status = 'lost';
  return { state: s, fx };
}

export function bossReward(state, def, rules) {
  const b = rules.boss;
  if (state.status === 'lost') return { total: b.effortXp, parts: [['effort', b.effortXp]] };
  const base = b.xpPerHp * state.maxHp * (b.tierMult[def.tier] ?? 1);
  const parts = [['base', base]];
  if (state.crits) parts.push(['crit', state.crits * b.critBonusXp]);
  if (state.flawless) parts.push(['flawless', Math.round(base * (b.flawlessMult - 1))]);
  if (state.attempt > 1) parts.push(['lesson', b.lessonRemembered]);
  return { total: parts.reduce((sum, [, v]) => sum + v, 0), parts };
}
