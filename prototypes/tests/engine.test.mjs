// Engine rules, run with: node --test prototypes/tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { trialXp, rankFor } from '../engine/rules.js';
import { recordTrial, pickNext, resolveQuestion } from '../engine/trials.js';
import { startBoss, answerBoss, bossReward, spendHint } from '../engine/boss.js';
import { initialProgress, migrate } from '../engine/progress.js';
import { struckOptions, fairyLine } from '../engine/hints.js';
import { validatePack } from '../engine/pack.js';

const pack = JSON.parse(readFileSync(new URL('../content/sample-pack.json', import.meta.url)));
const rules = pack.rules;
const boss = pack.bosses[0];

test('sample pack is valid', () => {
  assert.deepEqual(validatePack(pack), []);
});

test('xp: hints lower xp, repeats are halved, echoes get a bonus', () => {
  assert.equal(trialXp(rules, { correct: true, hintLevel: 0 }), 10);
  assert.equal(trialXp(rules, { correct: true, hintLevel: 3 }), 4);
  assert.equal(trialXp(rules, { correct: false, hintLevel: 0 }), 1);
  assert.equal(trialXp(rules, { correct: true, hintLevel: 0, repeat: true }), 5);
  assert.equal(trialXp(rules, { correct: true, hintLevel: 0, repeat: true, echo: true }), 13);
});

test('a miss queues an echo; a correct echo clears it', () => {
  let p = initialProgress();
  p = recordTrial(p, rules, { id: 'idx_last', correct: false, hintLevel: 0, echo: false }).progress;
  assert.deepEqual(p.echoQueue, ['idx_last']);
  assert.deepEqual(pickNext(pack, p), { id: 'idx_last', echo: true });
  assert.equal(resolveQuestion(pack, { id: 'idx_last', echo: true }).q.answer, 'd');
  p = recordTrial(p, rules, { id: 'idx_last', correct: true, hintLevel: 0, echo: true }).progress;
  assert.deepEqual(p.echoQueue, []);
});

test('assistance is tracked apart from mastery', () => {
  let p = initialProgress();
  p = recordTrial(p, rules, { id: 'range_stop', correct: true, hintLevel: 2, echo: false }).progress;
  assert.equal(p.seen.range_stop.independent, false);
  assert.equal(p.stats.assisted, 1);
  p = recordTrial(p, rules, { id: 'range_stop', correct: true, hintLevel: 0, echo: false }).progress;
  assert.equal(p.seen.range_stop.independent, true);
});

test('rank up emits an event', () => {
  const p = { ...initialProgress(), xp: 55 };
  const r = recordTrial(p, rules, { id: 'dict_get', correct: true, hintLevel: 0, echo: false });
  assert.equal(r.events[0]?.type, 'rank_up');
  assert.equal(rankFor(r.progress.xp, rules.ranks).id, 'genin');
});

test('boss: HP equals pool size; unassisted hits are crits', () => {
  let s = startBoss(boss, rules);
  assert.equal(s.hp, 5);
  assert.equal(s.hearts, 3);
  for (let i = 0; i < 5; i++) s = answerBoss(s, { correct: true, hintLevel: 0 }).state;
  assert.equal(s.status, 'won');
  const r = bossReward(s, boss, rules);
  assert.equal(r.total, 60 + 15 + 30); // base + 5 crits + flawless
});

test('boss: three misses lose; rematch puts misses first with more scrolls', () => {
  let s = startBoss(boss, rules);
  for (let i = 0; i < 3; i++) s = answerBoss(s, { correct: false, hintLevel: 0 }).state;
  assert.equal(s.status, 'lost');
  assert.equal(bossReward(s, boss, rules).total, rules.boss.effortXp);
  const re = startBoss(boss, rules, { attempt: 2, missed: s.missed });
  assert.deepEqual(re.queue.slice(0, s.missed.length).map((x) => x.echo), s.missed.map(() => true));
  assert.equal(re.hintCharges, rules.boss.rematchHintCharges);
  assert.equal(spendHint({ ...re, hintCharges: 0 }), null);
});

test('hint level 4 strikes exactly two wrong options', () => {
  const q = pack.trials[0];
  const struck = struckOptions(q, 4);
  assert.equal(struck.length, 2);
  assert.ok(!struck.includes(q.answer));
});

test('fairies share the hint, only the wording differs', () => {
  const hint = 'X';
  const lines = pack.fairies.map((f) => fairyLine(f, 'hint2', { hint }));
  lines.forEach((l) => assert.ok(l.includes(hint)));
  assert.equal(new Set(lines).size, pack.fairies.length);
});

test('migrate repairs broken saves', () => {
  const p = migrate({ xp: -4, echoQueue: 'nope', stats: { answered: 2 } });
  assert.equal(p.xp, 0);
  assert.deepEqual(p.echoQueue, []);
  assert.equal(p.stats.answered, 2);
  assert.equal(p.stats.bossesWon, 0);
});
