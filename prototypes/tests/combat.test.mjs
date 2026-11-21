// Combat engine invariants (docs/COMBAT.md), run with: node --test prototypes/tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { startCombat, step, EVENT_ORDER, EXTRA_EVENTS, validateConfig } from '../engine/combat.js';

const FIXTURE = JSON.parse(readFileSync(new URL('../content/combat-fixture.json', import.meta.url)));
const BOSS = 'iron_golem';
const QUESTIONS = [
  { id: 'q1', concept: 'lists', answer: 1, options: 4, echo: { answer: 2, options: 4 } },
  { id: 'q2', concept: 'indexing', answer: 0, options: 4, echo: { answer: 3, options: 4 } },
  { id: 'q3', concept: 'range', answer: 3, options: 4, echo: null },
  { id: 'q4', concept: 'types', answer: 2, options: 3, echo: { answer: 0, options: 3 } },
  { id: 'q5', concept: 'loops', answer: 1, options: 4, echo: null },
];

const cfg = (patch = {}) => {
  const c = structuredClone(FIXTURE);
  for (const [group, values] of Object.entries(patch)) c[group] = { ...c[group], ...values };
  return c;
};
const start = (o = {}) => startCombat({ config: cfg(), questions: QUESTIONS, cls: 'archer', fairy: 'noctis', boss: BOSS, seed: 7, ...o });
const wrongPick = (s) => (s.cur.answer + 1) % s.cur.options === s.cur.removed ? (s.cur.answer + 2) % s.cur.options : (s.cur.answer + 1) % s.cur.options;

// Applies one action and asserts it was accepted.
function run(state, action) {
  const r = step(state, action);
  assert.ok(r.events.length, `action ${JSON.stringify(action)} was rejected`);
  return r;
}
// Answer then draw the next question; returns events of both.
function turn(state, ok) {
  const a = run(state, { type: 'answer', pick: ok ? state.cur.answer : wrongPick(state) });
  if (a.state.ended) return a;
  const n = run(a.state, { type: 'next' });
  return { state: n.state, events: [...a.events, ...n.events] };
}
const types = (events) => events.map((e) => e.type);

// Deterministic policy over a seeded fight: answers right/wrong from a pattern, sometimes hints or uses the ability.
function simulate(seed, pattern, config = cfg()) {
  let { state, events } = startCombat({ config, questions: QUESTIONS, cls: 'archer', fairy: 'noctis', boss: BOSS, seed });
  const log = [...events];
  for (let i = 0; i < 200 && !state.ended; i++) {
    const p = pattern[i % pattern.length];
    if (p === 'h') { const r = step(state, { type: 'hint' }); state = r.state; log.push(...r.events); }
    if (p === 'm') { const r = step(state, { type: 'ability' }); state = r.state; log.push(...r.events); }
    const r = turn(state, p !== 'x');
    state = r.state;
    log.push(...r.events);
  }
  return { state, log };
}

test('fixture config is complete', () => {
  assert.deepEqual(validateConfig(FIXTURE, BOSS), []);
  assert.ok(validateConfig({}, BOSS).length > 0);
});

test('same seed and inputs give the same events and state', () => {
  const a = simulate(42, ['o', 'x', 'h', 'o', 'm', 'x', 'o']);
  const b = simulate(42, ['o', 'x', 'h', 'o', 'm', 'x', 'o']);
  assert.deepEqual(a.log, b.log);
  assert.deepEqual(a.state, b.state);
});

test('different seeds change only the draw order, never the rules', () => {
  const orders = new Set();
  for (let seed = 1; seed <= 20; seed++) orders.add(start({ seed }).state.cur.id);
  assert.ok(orders.size > 1, 'seed should affect question order');
});

test('step never mutates its input state', () => {
  const { state } = start();
  const before = structuredClone(state);
  step(state, { type: 'hint' });
  step(state, { type: 'answer', pick: state.cur.answer });
  assert.deepEqual(state, before);
});

test('events carry stable ids and a strictly increasing sequence', () => {
  const { log } = simulate(3, ['o', 'x', 'o', 'o']);
  log.forEach((e, i) => {
    assert.equal(e.seq, i + 1);
    assert.equal(e.id, `3:${e.seq}`);
  });
});

test('a turn follows COMBAT event order', () => {
  const { log } = simulate(5, ['o', 'h', 'x', 'm', 'o', 'o', 'x']);
  const known = new Set([...EVENT_ORDER, ...EXTRA_EVENTS]);
  log.forEach((e) => assert.ok(known.has(e.type), `unknown event ${e.type}`));
  // Within one answer resolution (PLAYER_ANSWERS .. NEXT_TURN_STARTED) the order index never goes back.
  let last = -1;
  for (const e of log) {
    const i = EVENT_ORDER.indexOf(e.type);
    if (e.type === 'PLAYER_ANSWERS') last = i;
    else if (i >= 0 && last >= 0) { assert.ok(i >= last, `${e.type} after index ${last}`); last = i; }
    if (e.type === 'NEXT_TURN_STARTED') last = -1;
  }
});

test('one answer resolves once; invalid answers are ignored', () => {
  const { state } = start();
  const a = run(state, { type: 'answer', pick: state.cur.answer });
  const again = step(a.state, { type: 'answer', pick: a.state.cur.answer });
  assert.equal(again.events.length, 0);
  assert.equal(again.state, a.state);
  for (const pick of [-1, 99, 1.5, undefined]) assert.equal(step(state, { type: 'answer', pick }).events.length, 0);
  assert.equal(step(state, { type: 'next' }).events.length, 0, 'cannot skip an unanswered question');
});

test('Twin Arrow: a correct opening deals two arrows of damage; a wrong one fizzles', () => {
  const { state } = start();
  const ok = run(state, { type: 'answer', pick: state.cur.answer });
  const dmg = ok.events.find((e) => e.type === 'DAMAGE_CALCULATED');
  assert.equal(dmg.damage, FIXTURE.archer.twinArrows * FIXTURE.archer.arrowDamage);
  assert.equal(ok.state.boss.hp, ok.state.boss.maxHp - dmg.damage);
  const bad = run(state, { type: 'answer', pick: wrongPick(state) });
  assert.ok(bad.events.some((e) => e.type === 'CLASS_ABILITY_RESOLVED' && e.fizzle));
  assert.equal(bad.state.boss.hp, bad.state.boss.maxHp);
});

test('Archer combo grows to its cap and resets on a wrong answer', () => {
  const config = cfg({ player: { hp: 99 } });
  config.bosses[BOSS] = { ...config.bosses[BOSS], hp: 99, actions: [{ id: 'wait', name: 'Wait', damage: 0 }] };
  let { state } = startCombat({ config, questions: QUESTIONS, cls: 'archer', fairy: 'noctis', boss: BOSS, seed: 1 });
  state = turn(state, true).state; // opening
  const dealt = [];
  for (let i = 0; i < 4; i++) {
    const r = turn(state, true);
    dealt.push(r.events.find((e) => e.type === 'DAMAGE_CALCULATED').damage);
    state = r.state;
  }
  assert.deepEqual(dealt, [2, 3, 3, 3]); // fixture: opening starts the streak at 1
  const miss = turn(state, false);
  assert.equal(miss.state.player.combo, 0);
  assert.ok(miss.events.some((e) => e.type === 'CLASS_ABILITY_RESOLVED' && e.reset));
  assert.equal(turn(miss.state, true).events.find((e) => e.type === 'DAMAGE_CALCULATED').damage, 1);
});

test('combo cap and opening rule come from config', () => {
  const config = cfg({ archer: { comboCap: 2, openingStartsCombo: false }, player: { hp: 99 } });
  config.bosses[BOSS] = { ...config.bosses[BOSS], hp: 99, actions: [{ id: 'wait', name: 'Wait', damage: 0 }] };
  let { state } = startCombat({ config, questions: QUESTIONS, cls: 'archer', fairy: 'noctis', boss: BOSS, seed: 1 });
  state = turn(state, true).state;
  const dealt = [];
  for (let i = 0; i < 3; i++) { const r = turn(state, true); dealt.push(r.events.find((e) => e.type === 'DAMAGE_CALCULATED').damage); state = r.state; }
  assert.deepEqual(dealt, [1, 2, 2]);
});

test('boss at 0 HP ends the fight immediately: no boss action, no later steps', () => {
  const config = cfg();
  config.bosses[BOSS] = { ...config.bosses[BOSS], hp: 2 };
  const { state } = startCombat({ config, questions: QUESTIONS, cls: 'archer', fairy: 'noctis', boss: BOSS, seed: 1 });
  const r = run(state, { type: 'answer', pick: state.cur.answer });
  assert.equal(r.state.boss.hp, 0);
  assert.equal(r.state.result, 'win');
  assert.equal(r.events.at(-1).type, 'BOSS_DEFEATED');
  assert.ok(!types(r.events).includes('BOSS_ACTION_RESOLVED'));
  assert.equal(r.state.player.hp, r.state.player.maxHp);
  assert.equal(step(r.state, { type: 'next' }).events.length, 0, 'ended fight accepts nothing');
});

test('a stunned boss skips its action', () => {
  const { state } = start();
  const stunned = structuredClone(state);
  stunned.boss.stunned = true;
  const r = run(stunned, { type: 'answer', pick: wrongPick(stunned) });
  const act = r.events.find((e) => e.type === 'BOSS_ACTION_RESOLVED');
  assert.equal(act.skipped, true);
  assert.equal(r.state.player.hp, r.state.player.maxHp);
  assert.equal(r.state.boss.stunned, false);
});

test('shield absorbs boss damage before HP and never goes negative', () => {
  const { state } = start();
  const shielded = structuredClone(state);
  shielded.player.shield = 1; // first boss action deals 2
  const r = run(shielded, { type: 'answer', pick: wrongPick(shielded) });
  const act = r.events.find((e) => e.type === 'BOSS_ACTION_RESOLVED');
  assert.equal(act.absorbed, 1);
  assert.equal(r.state.player.shield, 0);
  assert.equal(r.state.player.hp, r.state.player.maxHp - 1);
});

test('Fortify armor reduces the next hit to the configured minimum', () => {
  let { state } = start();
  state = turn(state, false).state; // turn 0: Stone Fist
  const afterFortify = turn(state, false); // turn 1: Fortify sets armor
  assert.equal(afterFortify.state.boss.armor, 1);
  const hit = turn(afterFortify.state, true);
  assert.ok(hit.events.some((e) => e.type === 'DEFENSES_APPLIED' && e.target === 'boss'));
  assert.equal(hit.state.boss.armor, 0);
});

test('HP stays within 0..max over many seeded fights, and every fight ends', () => {
  const patterns = [['o'], ['x'], ['o', 'x'], ['x', 'x', 'o'], ['h', 'm', 'o', 'x']];
  for (let seed = 1; seed <= 40; seed++) {
    for (const p of patterns) {
      const { state, log } = simulate(seed, p);
      assert.ok(state.ended, `seed ${seed} ${p} did not end`);
      for (const e of log) {
        if (e.playerHp !== undefined) assert.ok(e.playerHp >= 0 && e.playerHp <= state.player.maxHp);
        if (e.bossHp !== undefined) assert.ok(e.bossHp >= 0 && e.bossHp <= state.boss.maxHp);
      }
      assert.ok(state.player.shield >= 0);
    }
  }
});

test('Noctis never removes the correct option', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const { state } = start({ seed });
    const r = run(state, { type: 'ability' });
    assert.notEqual(r.state.cur.removed, r.state.cur.answer);
    assert.ok(r.state.cur.removed >= 0 && r.state.cur.removed < r.state.cur.options);
    assert.equal(step(r.state, { type: 'answer', pick: r.state.cur.removed }).events.length, 0, 'removed option cannot be picked');
  }
});

test('Mind Acceleration costs energy, lasts its turns, and fires once per fight', () => {
  let { state } = start();
  state = run(state, { type: 'ability' }).state;
  assert.equal(state.fairy.energy, FIXTURE.fairy.energyMax - FIXTURE.noctis.abilityCost);
  assert.equal(step(state, { type: 'ability' }).events.length, 0);
  state = turn(state, true).state;
  assert.ok(state.cur.removed >= 0, 'second turn also has an option removed');
  state = turn(state, true).state;
  assert.equal(state.cur.removed, -1, 'effect ends after its turns');
  assert.equal(state.fairy.abilityUsed, true);
  assert.equal(step(state, { type: 'ability' }).events.length, 0, 'once per fight');
});

test('an assisted correct answer is not solo; an unassisted one is', () => {
  const { state } = start();
  const solo = run(state, { type: 'answer', pick: state.cur.answer }).events.find((e) => e.type === 'ANSWER_VALIDATED');
  assert.equal(solo.solo, true);
  const helped = run(run(state, { type: 'hint' }).state, { type: 'answer', pick: state.cur.answer }).events.find((e) => e.type === 'ANSWER_VALIDATED');
  assert.equal(helped.solo, false);
  assert.equal(helped.hintLevel, 1);
});

test('hints spend energy; at 0 the fairy recovers one per completed turn and levels 1-2 stay free', () => {
  let { state } = start();
  for (let i = 0; i < 3; i++) state = run(state, { type: 'hint' }).state;
  assert.equal(state.fairy.energy, 0);
  assert.equal(state.fairy.state, 'recovering');
  assert.equal(state.fairy.recoveryTurns, 3);
});

test('recovery: free low hints, blocked high hints, timers drop once per turn', () => {
  let { state } = start();
  for (let i = 0; i < 3; i++) state = run(state, { type: 'hint' }).state;
  assert.equal(step(state, { type: 'hint' }).events.length, 0, 'level 4 needs energy while recovering');
  state = turn(state, true).state; // completes a turn: +1 energy
  assert.equal(state.fairy.energy, 1);
  assert.equal(state.fairy.recoveryTurns, 2);
  const free1 = run(state, { type: 'hint' });
  assert.equal(free1.events[0].free, true);
  const free2 = run(free1.state, { type: 'hint' });
  assert.equal(free2.events[0].free, true);
  assert.equal(free2.state.fairy.energy, 1, 'free hints cost nothing');
  assert.equal(step(free2.state, { type: 'hint' }).events.length, 0, 'level 3 is not free while recovering');
  state = turn(free2.state, true).state;
  state = turn(state, true).state;
  assert.equal(state.fairy.energy, FIXTURE.fairy.energyMax);
  assert.equal(state.fairy.state, 'available');
});

test('Chrono Reversal fires once on lethal damage with full resonance, then defeat is real', () => {
  const config = cfg({ player: { hp: 2 } });
  config.bosses[BOSS] = { ...config.bosses[BOSS], hp: 99, actions: [{ id: 'smash', name: 'Smash', damage: 2 }] };
  let { state } = startCombat({ config, questions: QUESTIONS, cls: 'archer', fairy: 'noctis', boss: BOSS, seed: 9 });
  state = structuredClone(state);
  state.amulet.resonance = state.amulet.threshold;
  state.fairy.energy = 1;
  const r = run(state, { type: 'answer', pick: state.cur.answer });
  const t = types(r.events);
  assert.ok(t.indexOf('FAIRY_SAVE_CHECKED') < t.indexOf('AMULET_CHECKED'), 'fairy save is checked before the Amulet');
  const amulet = r.events.find((e) => e.type === 'AMULET_CHECKED');
  assert.equal(amulet.chrono, true);
  assert.equal(r.state.player.hp, Math.ceil(2 * FIXTURE.amulet.revivePct));
  assert.equal(r.state.fairy.energy, FIXTURE.fairy.energyMax);
  assert.equal(r.state.boss.hp, 99 - 2, 'boss HP unchanged by the reversal');
  assert.equal(r.state.amulet.blessingUsed, true);
  const second = run(run(r.state, { type: 'next' }).state, { type: 'answer', pick: r.state.cur.answer });
  assert.equal(second.events.find((e) => e.type === 'AMULET_CHECKED').chrono, false);
  assert.equal(second.state.result, 'lose');
  assert.equal(second.events.at(-1).type, 'PLAYER_DEFEATED');
});

test('Chrono Reversal does not fire without full resonance', () => {
  const config = cfg({ player: { hp: 2 } });
  config.bosses[BOSS] = { ...config.bosses[BOSS], actions: [{ id: 'smash', name: 'Smash', damage: 2 }] };
  const { state } = startCombat({ config, questions: QUESTIONS, cls: 'archer', fairy: 'noctis', boss: BOSS, seed: 9 });
  const r = run(state, { type: 'answer', pick: wrongPick(state) });
  assert.equal(r.state.result, 'lose');
});

test('resonance grows on correct answers, more when solo, never drops for a hint', () => {
  let { state } = start();
  const solo = turn(state, true).state.amulet.resonance;
  assert.equal(solo, FIXTURE.amulet.gainPerAnswer + FIXTURE.amulet.independentBonus);
  const hinted = turn(run(state, { type: 'hint' }).state, true).state.amulet.resonance;
  assert.equal(hinted, FIXTURE.amulet.gainPerAnswer);
  assert.equal(turn(state, false).state.amulet.resonance, 0);
});

test('a missed question returns as a reworded echo after the configured delay', () => {
  let { state } = start();
  const missedId = state.cur.id;
  state = turn(state, false).state;
  assert.deepEqual(state.missed, [missedId]);
  const hasEcho = !!QUESTIONS.find((q) => q.id === missedId).echo;
  if (!hasEcho) return;
  let seen = null;
  for (let i = 0; i < FIXTURE.echo.delayTurns + 1 && !seen; i++) {
    if (state.cur.echo) seen = state.cur;
    else state = turn(state, true).state;
  }
  assert.equal(seen?.id, missedId);
  assert.equal(seen.answer, QUESTIONS.find((q) => q.id === missedId).echo.answer);
});

test('rematch puts missed questions first, reworded when possible', () => {
  const { state } = start({ missed: ['q3', 'q1'] });
  assert.equal(state.cur.id, 'q1');
  assert.equal(state.cur.echo, true);
  assert.equal(state.deck[0], 'q3', 'missed question without an echo is next in the deck');
});

test('unsupported classes and fairies are refused until specified', () => {
  for (const [cls, fairy] of [['knight', 'noctis'], ['mage', 'noctis'], ['archer', 'lumi'], ['archer', 'tsubaki']]) {
    assert.throws(() => start({ cls, fairy }), /not implemented/);
  }
  assert.throws(() => start({ seed: 1.5 }), /seed/);
  assert.throws(() => start({ questions: [{ id: 'bad', concept: 'x', answer: 4, options: 4 }] }), /out of range/);
});
