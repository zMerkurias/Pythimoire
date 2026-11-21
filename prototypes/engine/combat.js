// Deterministic combat engine (docs/COMBAT.md). Pure: no DOM, no clock, no Math.random.
//
//   startCombat(opts)      -> { state, events }   first question already drawn
//   step(state, action)    -> { state, events }   action: hint | ability | answer {pick} | next
//
// Same seed + config + questions + actions -> same events and state. The input state is never
// mutated; an invalid or repeated action returns the same state and no events.
// Every number comes from `config`. Values that fill COMBAT's open decisions live in a fixture
// (prototypes/content/combat-fixture.json) and are not canon.
//
// P3 foundation scope: Archer, Noctis, Power Amulet, one boss with a telegraphed action cycle.
// Knight, Mage, Lumi and Tsubaki throw until their open decisions are settled.
import { MAX_HINT } from './hints.js';

// COMBAT "Engine event order". A turn's events always appear in this relative order.
export const EVENT_ORDER = [
  'PLAYER_TURN_STARTED', 'HINT_REQUESTED', 'FAIRY_ENERGY_SPENT', 'PLAYER_ANSWERS', 'ANSWER_VALIDATED',
  'CLASS_ABILITY_RESOLVED', 'FAIRY_ABILITY_RESOLVED', 'DAMAGE_CALCULATED', 'DEFENSES_APPLIED',
  'PLAYER_HP_UPDATED', 'BOSS_ACTION_RESOLVED', 'LETHAL_CHECKED', 'FAIRY_SAVE_CHECKED', 'AMULET_CHECKED',
  'END_OF_TURN_EFFECTS', 'FAIRY_RECOVERS', 'RESONANCE_UPDATED', 'NEXT_TURN_STARTED',
];
// Not in COMBAT's list: FAIRY_ABILITY_ACTIVATED (player uses the fairy ability, before answering),
// BOSS_DEFEATED (ends the fight right after the damage step), PLAYER_DEFEATED (after AMULET_CHECKED).
export const EXTRA_EVENTS = ['FAIRY_ABILITY_ACTIVATED', 'BOSS_DEFEATED', 'PLAYER_DEFEATED'];

export const SUPPORTED = { classes: ['archer'], fairies: ['noctis'] };

const REQUIRED = {
  player: ['hp'],
  fairy: ['energyMax', 'hintCost', 'recoveryPerTurn', 'freeLevelsWhileRecovering'],
  noctis: ['abilityCost', 'durationTurns'],
  archer: ['twinArrows', 'arrowDamage', 'comboCap', 'openingStartsCombo'],
  amulet: ['threshold', 'gainPerAnswer', 'independentBonus', 'revivePct', 'restTurns'],
  echo: ['delayTurns'],
};

export function validateConfig(config, bossId) {
  const errors = [];
  for (const [group, keys] of Object.entries(REQUIRED)) {
    for (const k of keys) if (config?.[group]?.[k] === undefined) errors.push(`config.${group}.${k} missing`);
  }
  const boss = config?.bosses?.[bossId];
  if (!boss) errors.push(`config.bosses.${bossId} missing`);
  else {
    if (!(boss.hp > 0)) errors.push(`boss ${bossId}: hp must be > 0`);
    if (boss.armorMinDamage === undefined) errors.push(`boss ${bossId}: armorMinDamage missing`);
    if (!boss.actions?.length) errors.push(`boss ${bossId}: no actions`);
  }
  return errors;
}

export function startCombat({ config, questions, cls, fairy, boss: bossId, seed, missed = [] }) {
  if (!SUPPORTED.classes.includes(cls)) throw new Error(`class not implemented yet: ${cls}`);
  if (!SUPPORTED.fairies.includes(fairy)) throw new Error(`fairy not implemented yet: ${fairy}`);
  if (!Number.isInteger(seed)) throw new Error('seed must be an integer');
  const errors = validateConfig(config, bossId);
  if (errors.length) throw new Error(`combat config invalid:\n${errors.join('\n')}`);

  const bank = {};
  for (const q of questions) {
    if (bank[q.id]) throw new Error(`duplicate question id ${q.id}`);
    for (const v of [q, q.echo].filter(Boolean)) {
      if (!(v.answer >= 0 && v.answer < v.options)) throw new Error(`${q.id}: answer out of range`);
    }
    bank[q.id] = { concept: q.concept, answer: q.answer, options: q.options, echo: q.echo ?? null };
  }
  if (!questions.length) throw new Error('no questions');

  const B = config.bosses[bossId];
  const s = {
    seed, rng: seed >>> 0, seq: 0, turn: 0, ended: false, result: null, opening: true,
    cfg: config, bank,
    player: { cls, hp: config.player.hp, maxHp: config.player.hp, shield: 0, combo: 0, openingUsed: false },
    boss: { id: bossId, name: B.name, hp: B.hp, maxHp: B.hp, stunned: false, armor: 0, ai: 0, nextAction: B.actions[0] },
    fairy: { name: fairy, energy: config.fairy.energyMax, state: 'available', recoveryTurns: 0, abilityTurns: 0, abilityUsed: false, lockTurns: 0 },
    amulet: { resonance: 0, threshold: config.amulet.threshold, blessingUsed: false },
    deck: [], echoes: [], missed: [], cur: null, stats: {},
  };

  // Rematch: missed questions come first, reworded when an echo exists.
  const known = missed.filter((id) => bank[id]);
  for (const id of known) if (bank[id].echo) s.echoes.push({ id, due: 0 });
  const front = known.filter((id) => !bank[id].echo);
  s.deck = [...front, ...shuffle(s, Object.keys(bank).filter((id) => !known.includes(id)))];

  const events = [];
  drawQuestion(s, events);
  return { state: s, events };
}

export function step(state, action) {
  if (!state || state.ended) return { state, events: [] };
  const handler = HANDLERS[action?.type];
  if (!handler) return { state, events: [] };
  const s = structuredClone(state);
  const events = [];
  return handler(s, events, action) ? { state: s, events } : { state, events: [] };
}

const HANDLERS = { hint, ability, answer, next };

// ---------- actions ----------

function hint(s, out) {
  const c = s.cur, f = s.fairy, F = s.cfg.fairy;
  if (!c || c.answered || c.hintLevel >= MAX_HINT) return false;
  // Open decision 3 (fixture): recovery never blocks the first hint levels.
  const free = f.state === 'recovering' && c.hintLevel < F.freeLevelsWhileRecovering;
  if (!free && (f.state !== 'available' || f.energy < F.hintCost)) return false;
  c.hintLevel += 1;
  emit(s, out, 'HINT_REQUESTED', { questionId: c.id, level: c.hintLevel, free });
  if (!free) {
    f.energy -= F.hintCost;
    exhaustCheck(f, F);
    emit(s, out, 'FAIRY_ENERGY_SPENT', { energy: f.energy, state: f.state, recoveryTurns: f.recoveryTurns });
  }
  return true;
}

function ability(s, out) {
  const c = s.cur, f = s.fairy, N = s.cfg.noctis;
  if (!c || c.answered || c.removed >= 0) return false;
  if (f.abilityUsed || f.state !== 'available' || f.lockTurns > 0 || f.energy < N.abilityCost) return false;
  f.energy -= N.abilityCost;
  f.abilityUsed = true;
  f.abilityTurns = N.durationTurns;
  c.removed = pickRemoval(s, c);
  exhaustCheck(f, s.cfg.fairy);
  emit(s, out, 'FAIRY_ABILITY_ACTIVATED', { fairy: f.name, name: 'Mind Acceleration', turns: f.abilityTurns, removed: c.removed, energy: f.energy, state: f.state });
  return true;
}

function answer(s, out, { pick }) {
  const c = s.cur;
  if (!c || c.answered) return false; // one answer resolves once
  if (!Number.isInteger(pick) || pick < 0 || pick >= c.options || pick === c.removed) return false;
  c.answered = true;
  const { player: P, boss: B, fairy: F, amulet: A, cfg } = s;
  const ok = pick === c.answer;
  const solo = ok && c.hintLevel === 0 && c.removed < 0;
  emit(s, out, 'PLAYER_ANSWERS', { questionId: c.id, pick });
  emit(s, out, 'ANSWER_VALIDATED', { questionId: c.id, ok, solo, hintLevel: c.hintLevel, echo: c.echo });

  const st = stat(s, s.bank[c.id].concept);
  if (ok) { st.right += 1; if (solo) st.solo += 1; } else {
    st.wrong += 1;
    if (!s.missed.includes(c.id)) s.missed.push(c.id);
    if (!c.echo && s.bank[c.id].echo) s.echoes.push({ id: c.id, due: s.turn + cfg.echo.delayTurns });
  }

  // Class: Archer. Opening Twin Arrow, then Combo 1/2/3 (cap), reset on a wrong answer.
  const AR = cfg.archer;
  let raw = 0, arrows = 0;
  if (s.opening) {
    s.opening = false;
    P.openingUsed = true;
    if (ok) {
      arrows = AR.twinArrows;
      raw = arrows * AR.arrowDamage;
      P.combo = AR.openingStartsCombo ? 1 : 0;
      emit(s, out, 'CLASS_ABILITY_RESOLVED', { ability: 'twin_arrow', arrows, combo: P.combo });
    } else emit(s, out, 'CLASS_ABILITY_RESOLVED', { ability: 'twin_arrow', fizzle: true });
  } else if (ok) {
    P.combo += 1;
    arrows = 1;
    raw = Math.min(P.combo, AR.comboCap) * AR.arrowDamage;
    emit(s, out, 'CLASS_ABILITY_RESOLVED', { ability: 'combo', combo: P.combo });
  } else if (P.combo > 0) {
    P.combo = 0;
    emit(s, out, 'CLASS_ABILITY_RESOLVED', { ability: 'combo', reset: true, combo: 0 });
  }

  if (F.abilityTurns > 0) {
    F.abilityTurns -= 1;
    emit(s, out, 'FAIRY_ABILITY_RESOLVED', { fairy: F.name, name: 'Mind Acceleration', turnsLeft: F.abilityTurns });
  }

  // Damage to the boss, then its armor.
  let damage = raw;
  const armored = raw > 0 && B.armor > 0;
  if (armored) {
    damage = Math.max(cfg.bosses[B.id].armorMinDamage, raw - B.armor);
    B.armor = 0;
  }
  B.hp = clamp(B.hp - damage, 0, B.maxHp);
  emit(s, out, 'DAMAGE_CALCULATED', { target: 'boss', raw, damage, arrows, bossHp: B.hp });
  if (armored) emit(s, out, 'DEFENSES_APPLIED', { target: 'boss', blocked: raw - damage });

  if (B.hp <= 0) { // boss at 0 HP: no later step runs
    s.ended = true;
    s.result = 'win';
    emit(s, out, 'BOSS_DEFEATED', { boss: B.id, turn: s.turn });
    return true;
  }
  emit(s, out, 'PLAYER_HP_UPDATED', { hp: P.hp });

  // Boss acts unless stunned.
  const act = B.nextAction;
  if (B.stunned) {
    B.stunned = false;
    emit(s, out, 'BOSS_ACTION_RESOLVED', { action: act.id, skipped: true, reason: 'stunned' });
  } else {
    if (act.armor) B.armor = act.armor;
    const absorbed = Math.min(P.shield, act.damage);
    P.shield -= absorbed;
    const dealt = act.damage - absorbed;
    P.hp = clamp(P.hp - dealt, 0, P.maxHp);
    emit(s, out, 'BOSS_ACTION_RESOLVED', { action: act.id, name: act.name, damage: dealt, absorbed, armor: B.armor, playerHp: P.hp });
  }

  // Lethal: ordinary defenses (above) -> fairy save -> Amulet -> defeat.
  const lethal = P.hp <= 0;
  emit(s, out, 'LETHAL_CHECKED', { lethal });
  if (lethal) {
    emit(s, out, 'FAIRY_SAVE_CHECKED', { fairy: F.name, saved: false, reason: 'no_save_ability' });
    const AM = cfg.amulet;
    // Open decision 7 (fixture): Chrono Reversal needs full resonance.
    if (!A.blessingUsed && A.resonance >= A.threshold) {
      A.blessingUsed = true;
      P.hp = clamp(Math.ceil(P.maxHp * AM.revivePct), 1, P.maxHp);
      F.energy = cfg.fairy.energyMax;
      F.state = 'available';
      F.recoveryTurns = 0;
      F.lockTurns = AM.restTurns; // open decision 4 (fixture): the ability rests, hints stay available
      emit(s, out, 'AMULET_CHECKED', { chrono: true, playerHp: P.hp, lockTurns: F.lockTurns });
    } else {
      emit(s, out, 'AMULET_CHECKED', { chrono: false });
      s.ended = true;
      s.result = 'lose';
      emit(s, out, 'PLAYER_DEFEATED', { turn: s.turn });
      return true;
    }
  }

  // End of turn: timers drop once, fairy recovers, resonance grows.
  emit(s, out, 'END_OF_TURN_EFFECTS', { turn: s.turn });
  const FC = cfg.fairy;
  if (F.state === 'recovering') {
    F.energy = Math.min(FC.energyMax, F.energy + FC.recoveryPerTurn);
    if (F.energy >= FC.energyMax) F.state = 'available';
    F.recoveryTurns = recoveryLeft(F, FC);
    emit(s, out, 'FAIRY_RECOVERS', { energy: F.energy, state: F.state, recoveryTurns: F.recoveryTurns });
  }
  if (F.lockTurns > 0) F.lockTurns -= 1;
  if (ok) {
    // Hints never reduce resonance; independent answers add a bonus.
    A.resonance = Math.min(A.threshold, A.resonance + cfg.amulet.gainPerAnswer + (solo ? cfg.amulet.independentBonus : 0));
  }
  emit(s, out, 'RESONANCE_UPDATED', { resonance: A.resonance, threshold: A.threshold });

  s.turn += 1;
  const actions = cfg.bosses[B.id].actions;
  B.ai = (B.ai + 1) % actions.length; // open decision 8 (fixture): fixed telegraphed cycle
  B.nextAction = actions[B.ai];
  emit(s, out, 'NEXT_TURN_STARTED', { turn: s.turn, telegraph: B.nextAction.id });
  return true;
}

function next(s, out) {
  if (!s.cur?.answered) return false;
  drawQuestion(s, out);
  return true;
}

// ---------- helpers ----------

function drawQuestion(s, out) {
  let id, echo = false;
  const due = s.echoes.findIndex((e) => e.due <= s.turn);
  if (due >= 0) {
    id = s.echoes.splice(due, 1)[0].id;
    echo = true;
  } else {
    if (!s.deck.length) s.deck = shuffle(s, Object.keys(s.bank));
    id = s.deck.shift();
  }
  const src = echo ? s.bank[id].echo : s.bank[id];
  s.cur = { id, echo, answer: src.answer, options: src.options, hintLevel: 0, removed: -1, answered: false };
  if (s.fairy.abilityTurns > 0) s.cur.removed = pickRemoval(s, s.cur);
  stat(s, s.bank[id].concept).seen = true;
  emit(s, out, 'PLAYER_TURN_STARTED', { questionId: id, echo, removed: s.cur.removed, telegraph: s.boss.nextAction.id });
}

// Noctis removes one validated-wrong option, never the answer.
function pickRemoval(s, c) {
  const wrong = [];
  for (let i = 0; i < c.options; i++) if (i !== c.answer) wrong.push(i);
  return wrong[Math.floor(rand(s) * wrong.length)];
}

function exhaustCheck(f, F) {
  if (f.energy <= 0) {
    f.energy = 0;
    f.state = 'recovering';
    f.recoveryTurns = recoveryLeft(f, F);
  }
}

const recoveryLeft = (f, F) => Math.ceil((F.energyMax - f.energy) / F.recoveryPerTurn);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function stat(s, concept) {
  return (s.stats[concept] ??= { seen: false, right: 0, wrong: 0, solo: 0 });
}

function emit(s, out, type, payload = {}) {
  s.seq += 1;
  out.push({ id: `${s.seed}:${s.seq}`, seq: s.seq, turn: s.turn, type, ...payload });
}

// mulberry32; the generator state lives in the combat state so replays are exact.
function rand(s) {
  s.rng = (s.rng + 0x6d2b79f5) >>> 0;
  let t = s.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function shuffle(s, list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand(s) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
