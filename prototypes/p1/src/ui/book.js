// The grimoire: bookmark tabs on top, a two-page spread, and a pixel-stepped page flip.
import { h, reducedMotion, twoPage, cloneWithCanvas } from '../../../shared/dom.js';

const TABS = [
  { id: 'grimoire', kanji: '書' },
  { id: 'training', kanji: '修' },
  { id: 'boss', kanji: '鬼' },
  { id: 'fairies', kanji: '精' },
];
const FLIP_MS = 560;

export function createBook(root, app, views) {
  const leftEl = h('section', { class: 'page left', 'aria-label': 'left page' });
  const rightEl = h('section', { class: 'page right', 'aria-label': 'right page' });
  const spread = h('div', { class: 'spread' }, leftEl, rightEl);
  const tabsEl = h('nav', { class: 'bookmarks', 'aria-label': 'Chapters' });
  const book = h('div', { class: 'book' }, tabsEl, h('div', { class: 'cover' }, spread));
  root.replaceChildren(book);

  let current = null;
  let flipping = false;

  function paintTabs() {
    tabsEl.replaceChildren(...TABS.map((tab) => h('button', {
      class: `bookmark bm-${tab.id} ${current?.id === tab.id ? 'active' : ''}`,
      'aria-current': current?.id === tab.id ? 'page' : null,
      onclick: () => go(tab.id),
    }, h('span', { class: 'bm-kanji', 'aria-hidden': 'true' }, tab.kanji), h('span', { class: 'bm-label' }, app.t(`tab.${tab.id}`)))));
  }

  function go(id) {
    if (flipping || current?.id === id) return;
    const prev = current;
    const view = views[id];
    view.onShow?.();
    const { left, right } = view.render();
    current = view;
    paintTabs();
    location.hash = id;

    if (!prev || reducedMotion()) {
      leftEl.replaceChildren(left);
      rightEl.replaceChildren(right);
      return;
    }
    if (!twoPage()) {
      leftEl.replaceChildren(left);
      rightEl.replaceChildren(right);
      spread.classList.remove('slide-in');
      void spread.offsetWidth;
      spread.classList.add('slide-in');
      window.scrollTo({ top: 0 });
      return;
    }
    const forward = TABS.findIndex((x) => x.id === id) > TABS.findIndex((x) => x.id === prev.id);
    flip(forward, left, right);
  }

  // Forward: the right page lifts and turns over the spine; its back shows the new left page.
  function flip(forward, left, right) {
    flipping = true;
    const turningEl = forward ? rightEl : leftEl;
    const front = cloneWithCanvas(turningEl);
    front.classList.add('leaf-face', 'front');
    const backPage = h('section', { class: `page ${forward ? 'left' : 'right'} leaf-face back` }, cloneWithCanvas(forward ? left : right));
    const leaf = h('div', { class: `leaf ${forward ? 'fwd' : 'bwd'}`, 'aria-hidden': 'true' }, front, backPage);
    spread.append(leaf);
    (forward ? rightEl : leftEl).replaceChildren(forward ? right : left);
    requestAnimationFrame(() => requestAnimationFrame(() => leaf.classList.add('turn')));
    setTimeout(() => (forward ? leftEl : rightEl).replaceChildren(forward ? left : right), FLIP_MS / 2);
    setTimeout(() => {
      leaf.remove();
      flipping = false;
    }, FLIP_MS + 40);
  }

  function repaint() {
    if (!current) return;
    const { left, right } = current.render();
    leftEl.replaceChildren(left);
    rightEl.replaceChildren(right);
  }

  function refreshLabels() {
    paintTabs();
    repaint();
  }

  return { go, repaint, refreshLabels, get current() { return current; }, tabs: TABS };
}
