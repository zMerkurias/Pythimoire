// Bestiary: boss fight. Left page = shrine arena; right page = entry, then the questions.
import { h } from '../../../../shared/dom.js';
import { icon, oni } from '../../kit/sprites.js';
import { nightArena } from '../../kit/art.js';
import { leftHeader, illustration, heartsRow, questionBlock, optionList, createVoice, hintCard, sealButton, pxButton, seal } from '../parts.js';
import { resolveQuestion, grade, noteMiss } from '../../../../engine/trials.js';
import { hintText, struckOptions, MAX_HINT } from '../../../../engine/hints.js';
import { startBoss, currentTurn, spendHint, answerBoss, bossReward } from '../../../../engine/boss.js';
import { applyXp } from '../../../../engine/rules.js';

export function bestiaryView(app) {
  const def = app.pack.bosses[0];
  const rules = app.pack.rules;
  const voice = createVoice();
  const arena = buildArena(def);
  let s = null;
  let turn = null;
  let hint = 0;
  let answered = null;
  let reward = null;

  function begin(opts) {
    app.turnPage(() => {
      s = startBoss(def, rules, opts);
      reward = null;
      arena.reset();
      loadTurn();
      voice.say(app.line('bossStart'));
    });
  }
  function loadTurn() {
    turn = resolveQuestion(app.pack, currentTurn(s));
    hint = 0;
    answered = null;
  }
  function pick(id) {
    if (answered || s.status !== 'fight') return;
    const g = grade(turn.q, id);
    const { state, fx } = answerBoss(s, { correct: g.correct, hintLevel: hint });
    s = state;
    answered = g;
    if (!g.correct) app.commit(noteMiss(app.progress, turn.base.id));
    if (s.status === 'fight') voice.say(app.line(g.correct ? (hint ? 'correctAssisted' : 'correct') : 'wrong'));
    else finish();
    app.repaint();
    arena.play(fx);
  }
  function finish() {
    reward = bossReward(s, def, rules);
    const p = structuredClone(app.progress);
    const events = applyXp(p, rules.ranks, reward.total);
    if (s.status === 'won') p.stats.bossesWon += 1;
    else p.stats.bossesLost += 1;
    app.commit(p, events);
    app.bus.emit(s.status === 'won' ? 'boss_won' : 'boss_lost', { boss: def.name });
    voice.say(app.line(s.status === 'won' ? 'bossWin' : 'bossLose'));
  }
  function useScroll() {
    if (answered || hint >= MAX_HINT) return;
    const n = spendHint(s);
    if (!n) return voice.say(app.line('noScroll'));
    s = n;
    hint += 1;
    voice.say(app.line(`hint${hint}`, { hint: hintText(turn.q, hint) }));
    app.repaint();
  }
  function cont() {
    loadTurn();
    app.repaint();
  }

  return {
    id: 'bestiary',
    onShow() { if (!s) voice.say(`${def.kanji} ${def.name}. ${def.epithet}`); },
    onKey(e) {
      const k = e.key.toLowerCase();
      if (!s) { if (k === 'enter') begin(); return; }
      if (s.status !== 'fight') return;
      const idx = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
      if (idx >= 0 && !answered) {
        const o = turn.q.options[idx];
        if (o && !struckOptions(turn.q, hint).includes(o.id)) pick(o.id);
      } else if (k === 'h') useScroll();
      else if (k === 'enter' && answered) cont();
    },
    render() {
      const { t } = app;
      arena.update(s, t, app);
      const attacks = def.pool.map((id) => app.pack.trials.find((q) => q.id === id));
      const left = h('div', { class: 'page-inner' },
        leftHeader(app, t('p2.entry').toUpperCase()),
        arena.el,
        h('h3', { class: 'sec-title' }, icon('oni', 2), t('p2.attacks').toUpperCase()),
        h('ol', { class: 'attacks' }, attacks.map((q, i) => {
          const missed = s?.missed.includes(q.id);
          return h('li', { class: missed ? 'missed' : '' },
            h('span', { class: 'atk-n' }, String(i + 1)),
            h('span', { class: 'chip' }, q.concept),
            h('span', {}, q.prompt));
        })));

      let body;
      if (!s) {
        const b = rules.boss;
        body = [
          h('div', { class: 'entry-head' }, seal(def.kanji, 'big'),
            h('div', {}, h('h1', { class: 'chapter-title' }, def.name), h('p', { class: 'chapter-blurb' }, def.epithet))),
          h('dl', { class: 'entry' },
            h('dt', {}, t('p2.habitat')), h('dd', {}, def.habitat),
            h('dt', {}, t('p2.weakness')), h('dd', {}, def.weakness)),
          h('ul', { class: 'rules fr fr-quiet' },
            h('li', {}, t('b.rule1', { n: def.pool.length })),
            h('li', {}, t('b.rule2', { n: b.hearts })),
            h('li', {}, t('b.rule3')),
            h('li', {}, t('b.rule4', { n: b.hintCharges }))),
          h('div', { class: 'spacer' }),
          hintCard(app, voice, { level: 0 }),
          h('div', { class: 'page-foot' }, h('span', {}), sealButton(t('b.begin').toUpperCase(), '戦', () => begin())),
        ];
      } else if (s.status !== 'fight') {
        const won = s.status === 'won';
        const labels = { base: 'b.base', crit: 'b.crit', flawless: 'b.flawless', lesson: 'b.lesson', effort: 'b.effort' };
        body = [
          h('div', { class: 'entry-head' }, seal(won ? '勝' : '敗', `big ${won ? 'jade' : ''}`),
            h('h1', { class: 'chapter-title' }, won ? t('b.won') : t('b.lost'))),
          !won && h('p', { class: 'chapter-blurb' }, t('b.noLoss')),
          h('table', { class: 'reward fr fr-quiet' },
            reward.parts.map(([k, v]) => h('tr', {}, h('td', {}, t(labels[k])), h('td', {}, `+${v}`))),
            h('tr', { class: 'total' }, h('td', {}, t('b.total')), h('td', {}, `+${reward.total} XP`))),
          s.missed.length > 0 && h('p', { class: 'muted' }, `${t('b.missedList')}: `, s.missed.map((id) => app.pack.trials.find((q) => q.id === id).concept).join(', ')),
          h('div', { class: 'spacer' }),
          hintCard(app, voice, { level: hint }),
          h('div', { class: 'page-foot' },
            pxButton(t('b.home'), () => app.go('home')),
            won
              ? sealButton(t('b.again').toUpperCase(), '戦', () => begin())
              : sealButton(t('b.rematch', { n: rules.boss.rematchHintCharges }).toUpperCase(), '再', () => begin({ attempt: s.attempt + 1, missed: s.missed }))),
        ];
      } else {
        body = [
          h('div', { class: 'trial-bar' },
            h('span', { class: 'trial-of' }, `${t('p2.round', { n: s.cursor + (answered ? 0 : 1) })} · ${t('b.attempt', { n: s.attempt })}`.toUpperCase())),
          questionBlock(turn.q, { echo: turn.echo }),
          optionList(turn.q, { answered: !!answered, chosen: answered?.choiceId, struck: struckOptions(turn.q, hint), onPick: pick }),
          h('div', { class: 'spacer' }),
          hintCard(app, voice, {
            level: hint,
            actions: !answered && pxButton(`${t('b.hint', { n: s.hintCharges })} (H)`, useScroll, { disabled: hint >= MAX_HINT }),
          }),
          h('div', { class: 'page-foot' }, h('span', { class: 'keys' }, '1–4 · H · Enter'),
            pxButton(t('b.continue'), cont, { variant: 'primary', disabled: !answered })),
        ];
      }
      return { left, right: h('div', { class: 'page-inner' }, body) };
    },
  };
}

function buildArena(def) {
  const bossSprite = oni(6);
  const bossWrap = h('div', { class: 'boss' }, bossSprite, h('div', { class: 'boss-shadow' }));
  const hp = h('div', { class: 'hp' });
  const name = h('span', { class: 'plate-name' });
  const hearts = h('span', { class: 'hearts' });
  const scrolls = h('span', { class: 'scrolls' });
  const you = h('span', { class: 'plate-name' });
  const fx = h('div', { class: 'fx' });
  const banner = h('div', { class: 'banner' });
  const scene = h('div', { class: 'scene' }, illustration('arena', () => nightArena()), bossWrap,
    h('span', { class: 'firefly f1' }), h('span', { class: 'firefly f2' }), h('span', { class: 'firefly f3' }), fx, banner);
  const el = h('div', { class: 'arena' },
    h('div', { class: 'fr fr-dark plate' }, name, hp),
    h('div', { class: 'fr fr-card scene-frame' }, scene),
    h('div', { class: 'fr fr-dark plate' }, you, hearts, scrolls));
  return {
    el,
    reset() { bossWrap.className = 'boss'; banner.className = 'banner'; banner.textContent = ''; },
    update(s, t) {
      name.textContent = `${def.kanji} ${def.name}`;
      you.textContent = t('b.you');
      const max = s?.maxHp ?? def.pool.length;
      const cur = s?.hp ?? max;
      hp.replaceChildren(...Array.from({ length: max }, (_, i) => h('i', { class: i < cur ? 'on' : '' })));
      hearts.replaceChildren(...heartsRow(s?.hearts ?? 3, s?.maxHearts ?? 3, 3));
      scrolls.replaceChildren(...Array.from({ length: s?.hintCharges ?? 0 }, () => icon('scroll', 2)));
      if (s?.status === 'won') { bossWrap.classList.add('down'); banner.textContent = t('b.won'); banner.className = 'banner show good'; }
      if (s?.status === 'lost') { bossWrap.classList.add('gloat'); banner.textContent = t('b.lost'); banner.className = 'banner show bad'; }
    },
    play(effect) {
      const target = effect.type === 'hurt' ? el : bossWrap;
      const cls = effect.type === 'hurt' ? 'hurt' : 'hit';
      target.classList.remove(cls);
      void target.offsetWidth;
      target.classList.add(cls);
      setTimeout(() => target.classList.remove(cls), 500);
      const num = h('span', { class: `dmg ${effect.type}` }, effect.type === 'crit' ? '会心! −1' : effect.type === 'hit' ? '−1' : '♥ −1');
      fx.append(num);
      setTimeout(() => num.remove(), 1100);
    },
  };
}
