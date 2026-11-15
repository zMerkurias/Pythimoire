// Trials: a session of N questions. Left page = chapter frontispiece, right page = the trial.
// "Turn page" really turns the page to the next trial.
import { h } from '../../../../shared/dom.js';
import { icon } from '../../kit/sprites.js';
import { leftHeader, landscape, rankCard, progressPips, questionBlock, optionList, createVoice, hintCard, sealButton, pxButton, LETTERS } from '../parts.js';
import { pickNext, resolveQuestion, grade, recordTrial } from '../../../../engine/trials.js';
import { hintText, struckOptions, MAX_HINT } from '../../../../engine/hints.js';

const SESSION = 8;

export function trialsView(app) {
  const voice = createVoice();
  let turn = null;
  let hint = 0;
  let result = null;
  let session = newSession();

  function newSession() {
    return { results: [], xp: 0, alone: 0, echoes: 0 };
  }

  function next() {
    turn = resolveQuestion(app.pack, pickNext(app.pack, app.progress, { exclude: turn?.base.id }));
    hint = 0;
    result = null;
    voice.say(app.line(turn.echo ? 'echoIntro' : 'trainIntro'));
  }

  function pick(id) {
    if (result || session.results.length >= SESSION) return;
    const g = grade(turn.q, id);
    const r = recordTrial(app.progress, app.pack.rules, { id: turn.base.id, correct: g.correct, hintLevel: hint, echo: turn.echo });
    result = { ...g, xp: r.xp };
    session.results.push(g.correct);
    session.xp += r.xp;
    if (g.correct && hint === 0) session.alone += 1;
    if (g.correct && turn.echo) session.echoes += 1;
    app.commit(r.progress, r.events);
    app.bus.emit('trial_answered', { concept: turn.q.concept, correct: g.correct, hintLevel: hint, echo: turn.echo });
    voice.say(app.line(g.correct ? (hint ? 'correctAssisted' : 'correct') : 'wrong'));
    app.repaint();
  }

  function askHint() {
    if (result || hint >= MAX_HINT) return;
    hint += 1;
    voice.say(app.line(`hint${hint}`, { hint: hintText(turn.q, hint) }));
    app.repaint();
  }

  function turnPage() {
    if (!result) return;
    app.turnPage(() => {
      if (session.results.length >= SESSION) {
        result = null; // shows the session summary
        return;
      }
      next();
    });
  }

  function restart() {
    app.turnPage(() => {
      session = newSession();
      next();
    });
  }

  return {
    id: 'trials',
    mobileFirst: 'right',
    onShow() { if (!turn) next(); },
    onKey(e) {
      const k = e.key.toLowerCase();
      const idx = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
      if (idx >= 0 && !result) {
        const o = turn.q.options[idx];
        if (o && !struckOptions(turn.q, hint).includes(o.id)) pick(o.id);
      } else if (k === 'h') askHint();
      else if (k === 'enter' && result) turnPage();
    },
    render() {
      const { t } = app;
      const concept = app.pack.concepts?.[turn.base.concept] ?? { name: turn.base.concept, art: turn.base.concept, blurb: '' };
      const echoes = app.progress.echoQueue.length;
      const quest = [
        [t('p2.q1', { n: 3 }), session.results.length >= 3],
        [t('p2.q2'), session.alone > 0],
        [t('p2.q3'), session.echoes > 0],
      ];
      const left = h('div', { class: 'page-inner' },
        leftHeader(app, t('p2.artOf', { x: concept.art }).toUpperCase()),
        h('div', { class: 'frontis' }, landscape(app, conceptSeed(turn.base.concept))),
        h('h1', { class: 'chapter-title' }, t('p2.trialTitle', { x: concept.name })),
        h('p', { class: 'chapter-blurb' }, concept.blurb),
        rankCard(app),
        h('section', { class: 'quest' },
          h('h3', { class: 'sec-title' }, icon('knot', 2), t('p2.today').toUpperCase()),
          h('ul', {}, quest.map(([label, done]) => h('li', { class: done ? 'done' : '' },
            h('span', { class: 'box' }, done && icon('check', 2)), label)))),
        h('div', { class: 'fr fr-card echo-card' },
          icon('scroll', 3),
          h('div', {}, h('b', {}, t('p2.echoCard').toUpperCase()),
            h('div', {}, echoes ? t('p2.echoN', { n: echoes }) : t('p2.echoNone')))));

      const finished = session.results.length >= SESSION && result === null;
      let body;
      if (finished) {
        const right = session.results.filter(Boolean).length;
        body = h('div', { class: 'session-done' },
          h('h2', { class: 'chapter-title' }, t('p2.done')),
          h('p', {}, t('p2.summary', { right, total: SESSION, xp: session.xp })),
          progressPips(SESSION, session.results),
          pxButton(t('p2.again'), restart, { variant: 'primary' }));
      } else {
        const n = result ? session.results.length : session.results.length + 1;
        body = [
          h('div', { class: 'trial-bar' },
            h('span', { class: 'trial-of' }, t('p2.trialOf', { n: String(n).padStart(2, '0'), total: String(SESSION).padStart(2, '0') }).toUpperCase()),
            progressPips(SESSION, session.results)),
          questionBlock(turn.q, { echo: turn.echo }),
          optionList(turn.q, { answered: !!result, chosen: result?.choiceId, struck: struckOptions(turn.q, hint), onPick: pick }),
          result && h('p', { class: `outcome ${result.correct ? 'good' : 'bad'}` },
            result.correct
              ? (hint ? t('t.helped', { n: hint, xp: result.xp }) : t('t.alone', { xp: result.xp }))
              : t('t.missed', { xp: result.xp })),
          h('div', { class: 'spacer' }),
          hintCard(app, voice, {
            level: hint,
            actions: !result && (hint < MAX_HINT
              ? pxButton(`${t('p2.ask', { fairy: app.fairy().name })} (H)`, askHint)
              : h('span', { class: 'muted' }, t('t.maxed'))),
          }),
          h('div', { class: 'page-foot' },
            h('span', { class: 'keys' }, `1–4 / ${LETTERS.join('')} · H · Enter`),
            sealButton(t('p2.turn').toUpperCase(), '試', turnPage, { disabled: !result })),
        ];
      }
      const right = h('div', { class: 'page-inner' }, body);
      return { left, right };
    },
  };
}

function conceptSeed(id) {
  let s = 0;
  for (const c of id) s = (s * 31 + c.charCodeAt(0)) % 997;
  return s + 3;
}
