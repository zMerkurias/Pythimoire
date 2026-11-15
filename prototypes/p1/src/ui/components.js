// Shared page pieces: fairy dialogue box, question card, option menu, hint ladder, page header.
import { h, reducedMotion } from '../../../shared/dom.js';
import { fairySprite } from './sprites.js';
import { MAX_HINT } from '../../../engine/hints.js';

export function pageHead(kanji, title, extra) {
  return h('header', { class: 'page-head' },
    h('span', { class: 'chapter-seal', 'aria-hidden': 'true' }, kanji),
    h('h2', { class: 'px-title' }, title),
    extra);
}

// RPG text box with typewriter text. One instance per view, so typing survives repaints.
export function createFairyBox(app) {
  const portrait = h('div', { class: 'fb-portrait' });
  const name = h('div', { class: 'fb-name' });
  const text = h('p', { class: 'fb-text', 'aria-live': 'polite' });
  const more = h('span', { class: 'fb-more', 'aria-hidden': 'true' }, '▼');
  const el = h('div', { class: 'fairy-box', onclick: () => finish() },
    portrait, h('div', { class: 'fb-body' }, name, text, more));
  let timer = null;
  let full = '';

  function setFairy() {
    const f = app.fairy();
    portrait.replaceChildren(fairySprite(f, 4));
    name.textContent = `${f.kanji} ${f.name}`;
    el.dataset.fairy = f.id;
  }
  function finish() {
    clearInterval(timer);
    timer = null;
    text.textContent = full;
    el.classList.remove('typing');
  }
  function say(line) {
    setFairy();
    full = line;
    clearInterval(timer);
    if (reducedMotion()) return finish();
    text.textContent = '';
    el.classList.add('typing');
    let i = 0;
    timer = setInterval(() => {
      i += 2;
      text.textContent = full.slice(0, i);
      if (i >= full.length) finish();
    }, 24);
  }
  setFairy();
  return { el, say, setFairy };
}

export function questionCard(q, { echo }) {
  const pips = '◆'.repeat(q.difficulty) + '◇'.repeat(Math.max(0, 3 - q.difficulty));
  return h('div', { class: 'q-card' },
    h('div', { class: 'q-meta' },
      h('span', { class: 'tag' }, q.concept),
      echo && h('span', { class: 'tag tag-echo' }, 'echo'),
      h('span', { class: 'pips', title: `difficulty ${q.difficulty}/3` }, pips)),
    h('p', { class: 'q-prompt' }, q.prompt),
    q.code && h('pre', { class: 'code' }, h('code', {}, q.code)));
}

export function optionMenu(q, { answered, chosen, struck = [], onPick }) {
  return h('ol', { class: 'options', role: 'list' },
    q.options.map((o, i) => {
      const cls = ['opt', 'px-box'];
      const isStruck = struck.includes(o.id);
      if (isStruck) cls.push('struck');
      if (answered && o.id === q.answer) cls.push('right');
      if (answered && o.id === chosen && o.id !== q.answer) cls.push('wrong');
      return h('li', {},
        h('button', {
          class: cls.join(' '),
          disabled: answered || isStruck,
          onclick: () => onPick(o.id),
        },
        h('span', { class: 'opt-key' }, String(i + 1)),
        h('span', { class: 'opt-text' }, o.text)));
    }));
}

export function whyNotes(q, chosen) {
  return h('ul', { class: 'why-notes' },
    q.options.map((o) => h('li', {
      class: `why ${o.id === q.answer ? 'why-right' : ''} ${o.id === chosen ? 'why-chosen' : ''}`,
    },
    h('b', {}, o.id === q.answer ? '✓ ' : '✗ ', o.text),
    h('span', {}, o.why))));
}

export function hintLadder(level, label) {
  return h('div', { class: 'ladder', role: 'meter', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': MAX_HINT, 'aria-valuenow': level },
    Array.from({ length: MAX_HINT }, (_, i) => h('span', { class: `rung ${i < level ? 'on' : ''}` }, String(i + 1))));
}

export function pxButton(label, onClick, { variant = '', disabled = false, title } = {}) {
  return h('button', { class: `px-btn ${variant}`, onclick: onClick, disabled, title }, label);
}
