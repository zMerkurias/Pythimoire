// Training: one MCQ trial at a time, hint ladder in the margin, whys after answering.
import { h } from '../../../../shared/dom.js';
import { pageHead, createFairyBox, questionCard, optionMenu, whyNotes, hintLadder, pxButton } from '../components.js';
import { pickNext, resolveQuestion, grade, recordTrial } from '../../../../engine/trials.js';
import { hintText, struckOptions, MAX_HINT } from '../../../../engine/hints.js';

export function trainingView(app) {
  const fairy = createFairyBox(app);
  let turn = null;
  let hint = 0;
  let result = null;

  function next() {
    turn = resolveQuestion(app.pack, pickNext(app.pack, app.progress, { exclude: turn?.base.id }));
    hint = 0;
    result = null;
    fairy.say(app.line(turn.echo ? 'echoIntro' : 'trainIntro'));
  }

  function pick(id) {
    if (result) return;
    const g = grade(turn.q, id);
    const r = recordTrial(app.progress, app.pack.rules, {
      id: turn.base.id, correct: g.correct, hintLevel: hint, echo: turn.echo,
    });
    result = { ...g, xp: r.xp };
    app.commit(r.progress, r.events);
    app.bus.emit('trial_answered', { concept: turn.q.concept, correct: g.correct, hintLevel: hint, echo: turn.echo });
    fairy.say(app.line(g.correct ? (hint ? 'correctAssisted' : 'correct') : 'wrong'));
    app.repaint();
  }

  function askHint() {
    if (result || hint >= MAX_HINT) return;
    hint += 1;
    app.bus.emit('hint_used', { level: hint });
    fairy.say(app.line(`hint${hint}`, { hint: hintText(turn.q, hint) }));
    app.repaint();
  }

  function advance() {
    next();
    app.repaint();
  }

  return {
    id: 'training',
    onShow() {
      fairy.setFairy();
      if (!turn) next();
    },
    onKey(e) {
      const k = e.key.toLowerCase();
      if (/^[1-4]$/.test(k) && !result) {
        const o = turn.q.options[Number(k) - 1];
        if (o && !struckOptions(turn.q, hint).includes(o.id)) pick(o.id);
      } else if (k === 'h') askHint();
      else if ((k === 'enter' || k === 'n') && result) advance();
    },
    render() {
      const { t } = app;
      const q = turn.q;
      const outcome = result && h('p', { class: `outcome ${result.correct ? 'good' : 'bad'}` },
        result.correct
          ? (hint ? t('t.helped', { n: hint, xp: result.xp }) : t('t.alone', { xp: result.xp }))
          : t('t.missed', { xp: result.xp }));

      const left = h('div', { class: 'page-inner' },
        pageHead('修', t('t.title')),
        questionCard(q, { echo: turn.echo }),
        optionMenu(q, { answered: !!result, chosen: result?.choiceId, struck: struckOptions(q, hint), onPick: pick }),
        outcome,
        result && pxButton(t('t.next'), advance, { variant: 'primary' }));

      const right = h('div', { class: 'page-inner margin-page' },
        pageHead('注', t('t.margin')),
        h('div', { class: 'hint-row' },
          h('span', { class: 'label' }, t('t.level')),
          hintLadder(hint, t('t.level'))),
        !result && (hint < MAX_HINT
          ? pxButton(t('t.ask', { fairy: app.fairy().name }), askHint)
          : h('p', { class: 'note' }, t('t.maxed'))),
        !result && hint === 0 && h('p', { class: 'note' }, t('t.tip')),
        result && h('h3', { class: 'px-sub' }, t('t.why')),
        result && whyNotes(q, result.choiceId),
        h('div', { class: 'spacer' }),
        fairy.el);

      return { left, right };
    },
  };
}
