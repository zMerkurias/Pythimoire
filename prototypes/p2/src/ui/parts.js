// Shared page parts for prototype 2.
import { h, reducedMotion } from '../../../shared/dom.js';
import { icon, fairyHD } from '../kit/sprites.js';
import { inkLandscape } from '../kit/art.js';
import { memo } from '../kit/pixel.js';
import { rankFor, nextRank } from '../../../engine/rules.js';
import { MAX_HINT } from '../../../engine/hints.js';

export const LETTERS = ['A', 'B', 'C', 'D'];

export function seal(kanji, variant = '') {
  return h('span', { class: `seal ${variant}`, 'aria-hidden': 'true' }, kanji);
}

export function leftHeader(app, subtitle) {
  return h('header', { class: 'run-head' },
    h('div', { class: 'run-top' },
      icon('knot', 3),
      h('span', { class: 'run-title' }, 'PYTHIMOIRE'),
      h('span', { class: 'run-page' }, String(app.pageNo).padStart(3, '0'))),
    h('div', { class: 'run-sub' }, h('span', {}, subtitle)));
}

// Copy a memoised illustration into a fresh canvas element.
export function illustration(key, paint, cls = '') {
  const s = memo(key, paint);
  const c = document.createElement('canvas');
  c.width = s.w;
  c.height = s.h;
  c.getContext('2d').drawImage(s.c, 0, 0);
  c.className = `illus ${cls}`;
  c.setAttribute('aria-hidden', 'true');
  return c;
}

export function landscape(app, seed = 4) {
  const dark = app.prefs.mode === 'dark';
  return illustration(`land:${seed}:${dark}`, () => inkLandscape({ seed, dark }), 'landscape');
}

export function rankCard(app, { hearts } = {}) {
  const ranks = app.pack.rules.ranks;
  const xp = app.progress.xp;
  const r = rankFor(xp, ranks);
  const n = nextRank(xp, ranks);
  const lv = ranks.indexOf(r) + 1;
  const lo = r.xp;
  const hi = n ? n.xp : xp;
  const pct = n ? Math.round(((xp - lo) / (hi - lo)) * 100) : 100;
  return h('div', { class: 'fr fr-gold rank-card' },
    h('div', { class: 'rank-emblem' }, icon('emblem', 4)),
    h('div', { class: 'rank-body' },
      h('div', { class: 'rank-line' },
        h('span', { class: 'rank-name' }, r.name.toUpperCase(), ' ', h('span', { class: 'kanji' }, r.kanji)),
        hearts && h('span', { class: 'rank-hearts' }, hearts)),
      h('div', { class: 'rank-lv' }, app.t('p2.level', { n: String(lv).padStart(2, '0') })),
      h('div', { class: 'rank-xp' },
        h('div', { class: 'xp-track' }, h('span', { style: `width:${pct}%` })),
        h('span', { class: 'xp-num' }, n ? `${xp} / ${hi} XP` : `${xp} XP`))));
}

export function heartsRow(cur, max, scale = 3) {
  return Array.from({ length: max }, (_, i) => icon(i < cur ? 'heart' : 'heartEmpty', scale));
}

export function progressPips(total, results) {
  return h('div', { class: 'pips' },
    Array.from({ length: total }, (_, i) => h('span', {
      class: `pip ${results[i] === true ? 'ok' : results[i] === false ? 'miss' : i === results.length ? 'now' : ''}`,
    })));
}

export function questionBlock(q, { echo, label }) {
  return h('div', { class: 'question' },
    h('div', { class: 'q-tags' },
      label && h('span', { class: 'q-label' }, label),
      h('span', { class: 'chip' }, q.concept),
      echo && h('span', { class: 'chip echo' }, 'echo')),
    h('h2', { class: 'q-text' }, q.prompt),
    q.code && h('pre', { class: 'q-code fr fr-dark' }, h('code', {}, q.code)));
}

// Options A–D. After answering, each option shows its "why" underneath.
export function optionList(q, { answered, chosen, struck = [], onPick }) {
  return h('ol', { class: 'opts' }, q.options.map((o, i) => {
    const isStruck = struck.includes(o.id);
    const right = answered && o.id === q.answer;
    const wrong = answered && o.id === chosen && !right;
    const kind = right ? 'jade' : wrong ? 'seal' : 'quiet';
    return h('li', {},
      h('button', {
        class: `opt fr fr-${kind} ${isStruck ? 'struck' : ''} ${answered && !right && !wrong ? 'dim' : ''}`,
        disabled: answered || isStruck,
        onclick: () => onPick(o.id),
        'aria-label': `${LETTERS[i]}: ${o.text}`,
      },
      h('span', { class: `dia ${right ? 'jade' : wrong ? 'red' : ''}` }, LETTERS[i]),
      h('span', { class: 'opt-body' },
        h('span', { class: 'opt-text' }, o.text),
        answered && (right || wrong || chosen === undefined) && h('span', { class: 'opt-why' }, o.why)),
      right && seal('正', 'jade small'),
      wrong && seal('誤', 'small')));
  }));
}

export function createVoice() {
  const text = h('p', { class: 'voice', 'aria-live': 'polite' });
  let timer = null;
  let full = '';
  const finish = () => { clearInterval(timer); timer = null; text.textContent = full; text.classList.remove('typing'); };
  text.addEventListener('click', finish);
  return {
    el: text,
    say(line) {
      full = line;
      clearInterval(timer);
      if (reducedMotion()) return finish();
      text.textContent = '';
      text.classList.add('typing');
      let i = 0;
      timer = setInterval(() => {
        i += 2;
        text.textContent = full.slice(0, i);
        if (i >= full.length) finish();
      }, 22);
    },
  };
}

// Hint card with the fairy floating beside it (bottom of the right page).
export function hintCard(app, voice, { level, actions }) {
  const f = app.fairy();
  return h('div', { class: 'fr fr-card hint-card' },
    h('div', { class: 'hint-main' },
      h('div', { class: 'hint-head' },
        icon('sun', 2),
        h('b', {}, app.t('p2.ladder').toUpperCase()),
        h('span', {}, ` · ${level} / ${MAX_HINT}`),
        h('span', { class: 'rungs' }, Array.from({ length: MAX_HINT }, (_, i) => h('i', { class: i < level ? 'on' : '' })))),
      h('div', { class: 'hint-who' }, `${f.kanji} ${f.name}`),
      voice.el,
      actions && h('div', { class: 'hint-actions' }, actions)),
    h('div', { class: 'hint-fairy' }, fairyHD(f, 3), h('span', { class: 'sparkle s1' }), h('span', { class: 'sparkle s2' })));
}

export function sealButton(label, kanji, onClick, { disabled = false, variant = '' } = {}) {
  return h('button', { class: `seal-btn ${variant}`, onclick: onClick, disabled }, seal(kanji), h('span', {}, label), h('span', { class: 'arrow' }, '→'));
}

export function pxButton(label, onClick, { variant = '', disabled = false } = {}) {
  return h('button', { class: `pbtn ${variant}`, onclick: onClick, disabled }, label);
}
