// Boss fight: arena on the left page, the question and fairy on the right page.
import { h } from '../../../../shared/dom.js';
import { sprite } from '../sprites.js';
import { pageHead, createFairyBox, questionCard, optionMenu, whyNotes, pxButton } from '../components.js';
import { resolveQuestion, grade, noteMiss } from '../../../../engine/trials.js';
import { hintText, struckOptions, MAX_HINT } from '../../../../engine/hints.js';
import { startBoss, currentTurn, spendHint, answerBoss, bossReward } from '../../../../engine/boss.js';
import { applyXp } from '../../../../engine/rules.js';

export function bossView(app) {
  const def = app.pack.bosses[0];
  const rules = app.pack.rules;
  const fairy = createFairyBox(app);
  const arena = buildArena(def);
  let s = null; // boss state; null = intro screen
  let turn = null;
  let hint = 0;
  let answered = null;
  let reward = null;

  function begin(opts) {
    s = startBoss(def, rules, opts);
    reward = null;
    arena.reset();
    loadTurn();
    fairy.say(app.line('bossStart'));
    app.repaint();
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
    app.bus.emit('boss_answer', { correct: g.correct, crit: fx.type === 'crit' });
    if (s.status === 'fight') {
      fairy.say(app.line(g.correct ? (hint ? 'correctAssisted' : 'correct') : 'wrong'));
    } else finish();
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
    fairy.say(app.line(s.status === 'won' ? 'bossWin' : 'bossLose'));
  }

  function useScroll() {
    if (answered || hint >= MAX_HINT) return;
    const next = spendHint(s);
    if (!next) {
      fairy.say(app.line('noScroll'));
      return;
    }
    s = next;
    hint += 1;
    fairy.say(app.line(`hint${hint}`, { hint: hintText(turn.q, hint) }));
    app.repaint();
  }

  function cont() {
    loadTurn();
    app.repaint();
  }

  return {
    id: 'boss',
    onShow() {
      fairy.setFairy();
      if (!s) fairy.say(`${def.kanji} ${def.name}. ${def.epithet}`);
    },
    onKey(e) {
      const k = e.key.toLowerCase();
      if (!s) {
        if (k === 'enter') begin();
        return;
      }
      if (s.status !== 'fight') return;
      if (/^[1-4]$/.test(k) && !answered) {
        const o = turn.q.options[Number(k) - 1];
        if (o && !struckOptions(turn.q, hint).includes(o.id)) pick(o.id);
      } else if (k === 'h') useScroll();
      else if ((k === 'enter' || k === 'n') && answered) cont();
    },
    render() {
      const { t } = app;
      arena.update(s, t);
      const left = h('div', { class: 'page-inner' },
        pageHead('鬼', t('b.title'), s && h('span', { class: 'attempt' }, t('b.attempt', { n: s.attempt }))),
        arena.el);

      let body;
      if (!s) {
        const b = rules.boss;
        body = [
          h('h3', { class: 'px-sub boss-name' }, def.name),
          h('p', { class: 'epithet' }, def.epithet),
          h('ul', { class: 'rules' },
            h('li', {}, t('b.rule1', { n: def.pool.length })),
            h('li', {}, t('b.rule2', { n: b.hearts })),
            h('li', {}, t('b.rule3')),
            h('li', {}, t('b.rule4', { n: b.hintCharges }))),
          pxButton(t('b.begin'), () => begin(), { variant: 'primary' }),
        ];
      } else if (s.status !== 'fight') {
        body = resultPanel(t);
      } else {
        body = [
          questionCard(turn.q, { echo: turn.echo }),
          optionMenu(turn.q, { answered: !!answered, chosen: answered?.choiceId, struck: struckOptions(turn.q, hint), onPick: pick }),
          answered
            ? [whyNotes(turn.q, answered.choiceId), pxButton(t('b.continue'), cont, { variant: 'primary' })]
            : pxButton(t('b.hint', { n: s.hintCharges }), useScroll, { disabled: hint >= MAX_HINT }),
        ];
      }
      const right = h('div', { class: 'page-inner' }, body, h('div', { class: 'spacer' }), fairy.el);
      return { left, right };
    },
  };

  function resultPanel(t) {
    const won = s.status === 'won';
    const labels = { base: 'b.base', crit: 'b.crit', flawless: 'b.flawless', lesson: 'b.lesson', effort: 'b.effort' };
    return [
      h('h3', { class: `px-sub result ${won ? 'good' : 'bad'}` }, won ? t('b.won') : t('b.lost')),
      !won && h('p', { class: 'note' }, t('b.noLoss')),
      h('table', { class: 'reward' },
        reward.parts.map(([k, v]) => h('tr', {}, h('td', {}, t(labels[k])), h('td', {}, `+${v}`))),
        h('tr', { class: 'total' }, h('td', {}, t('b.total')), h('td', {}, `+${reward.total} XP`))),
      s.missed.length > 0 && h('p', { class: 'note' }, `${t('b.missedList')}: `,
        s.missed.map((id) => app.pack.trials.find((q) => q.id === id).concept).join(', ')),
      h('div', { class: 'btn-row' },
        won
          ? pxButton(t('b.again'), () => begin(), { variant: 'primary' })
          : pxButton(t('b.rematch', { n: rules.boss.rematchHintCharges }), () => begin({ attempt: s.attempt + 1, missed: s.missed }), { variant: 'primary' }),
        pxButton(t('b.home'), () => app.go('grimoire'))),
    ];
  }
}

function buildArena(def) {
  const bossSprite = sprite(def.sprite, { scale: 6, label: def.name });
  const bossWrap = h('div', { class: 'boss-wrap' }, bossSprite);
  const name = h('div', { class: 'plate-name' });
  const hp = h('div', { class: 'hpbar', role: 'meter', 'aria-label': 'Boss HP' });
  const hearts = h('div', { class: 'hearts' });
  const scrolls = h('div', { class: 'scrolls' });
  const you = h('span', { class: 'plate-name' });
  const fx = h('div', { class: 'fx-layer', 'aria-hidden': 'true' });
  const banner = h('div', { class: 'arena-banner' });
  const el = h('div', { class: 'arena' },
    h('div', { class: 'boss-plate px-box dark' }, name, hp),
    h('div', { class: 'scene' }, h('div', { class: 'sky' }), h('div', { class: 'ground' }), bossWrap, fx, banner),
    h('div', { class: 'player-plate px-box dark' }, you, hearts, scrolls));

  return {
    el,
    reset() {
      bossWrap.className = 'boss-wrap';
      banner.textContent = '';
      banner.className = 'arena-banner';
    },
    update(s, t) {
      name.textContent = `${def.kanji} ${def.name}`;
      you.textContent = t('b.you');
      const max = s?.maxHp ?? def.pool.length;
      const cur = s?.hp ?? max;
      hp.replaceChildren(...Array.from({ length: max }, (_, i) => h('span', { class: `cell ${i < cur ? 'on' : ''}` })));
      hp.setAttribute('aria-valuenow', cur);
      hp.setAttribute('aria-valuemax', max);
      const maxH = s?.maxHearts ?? 3;
      const curH = s?.hearts ?? maxH;
      hearts.replaceChildren(...Array.from({ length: maxH }, (_, i) =>
        sprite('heart', { scale: 3, preset: i < curH ? 'heart' : 'heartEmpty' })));
      scrolls.replaceChildren(...Array.from({ length: s?.hintCharges ?? 0 }, () => sprite('scroll', { scale: 3 })));
      if (s?.status === 'won') {
        bossWrap.classList.add('down');
        banner.textContent = t('b.won');
        banner.className = 'arena-banner show good';
      } else if (s?.status === 'lost') {
        bossWrap.classList.add('gloat');
        banner.textContent = t('b.lost');
        banner.className = 'arena-banner show bad';
      }
    },
    play(effect) {
      const cls = effect.type === 'hurt' ? 'hurt' : 'hit';
      const target = effect.type === 'hurt' ? el : bossWrap;
      target.classList.remove(cls);
      void target.offsetWidth; // restart the animation
      target.classList.add(cls);
      setTimeout(() => target.classList.remove(cls), 450);
      const label = effect.type === 'crit' ? '会心! -1' : effect.type === 'hit' ? '-1' : '♥ -1';
      const num = h('span', { class: `dmg ${effect.type}` }, label);
      fx.append(num);
      setTimeout(() => num.remove(), 1000);
    },
  };
}
