// Prototype 2 grimoire: desk scene, left icon rail, leather book with page stack,
// ribbon bookmarks on the fore-edge, and a smoother shaded page turn.
import { h, reducedMotion, cloneWithCanvas } from '../../../shared/dom.js';
import { icon, fairyHD } from '../kit/sprites.js';
import { candleFrames, inkpot, rolledScroll } from '../kit/art.js';
import { asSprite } from '../kit/pixel.js';

export const TABS = [
  { id: 'home', icon: 'book' },
  { id: 'quests', icon: 'quest', locked: true },
  { id: 'trials', icon: 'knot' },
  { id: 'codex', icon: 'codex', locked: true },
  { id: 'bestiary', icon: 'oni' },
  { id: 'tomes', icon: 'tomes', locked: true },
  { id: 'fairies', icon: 'fairy' },
  { id: 'oracle', icon: 'oracle', locked: true },
];
const FLIP_MS = 720;
const wide = () => matchMedia('(min-width: 961px)').matches;

export function createBook(root, app, views) {
  const leftEl = h('section', { class: 'page left' });
  const rightEl = h('section', { class: 'page right' });
  const pages = h('div', { class: 'pages' }, leftEl, h('div', { class: 'gutter', 'aria-hidden': 'true' }), rightEl);
  const ribbons = h('nav', { class: 'ribbons', 'aria-label': 'Chapters' });
  const rail = h('nav', { class: 'rail', 'aria-label': 'Settings' });
  const book = h('div', { class: 'book' },
    h('div', { class: 'cover' }, h('div', { class: 'stack', 'aria-hidden': 'true' }), pages),
    ribbons);
  const decor = h('div', { class: 'decor', 'aria-hidden': 'true' },
    h('div', { class: 'candle' }, asSprite(candleFrames(), 4, 'candle-sheet')),
    h('div', { class: 'inkpot' }, asSprite(inkpot(), 4)),
    h('div', { class: 'scroll-prop' }, asSprite(rolledScroll(), 4)),
    h('div', { class: 'glow' }));
  root.replaceChildren(decor, h('div', { class: 'stage' }, rail, book));

  let current = null;
  let flipping = false;
  app.pageNo = 11;

  function paintRail() {
    const { prefs, t } = app;
    rail.replaceChildren(
      railBtn(icon('book', 2), t('p2.home'), () => go('home')),
      railBtn(icon(prefs.mode === 'dark' ? 'sun' : 'moon', 2), t('hud.theme'), () => app.setPrefs({ mode: prefs.mode === 'dark' ? 'light' : 'dark' })),
      railBtn(h('span', { class: 'lang' }, prefs.lang === 'en' ? 'VI' : 'EN'), t('hud.lang'), () => app.setPrefs({ lang: prefs.lang === 'en' ? 'vi' : 'en' })),
      h('a', { class: 'rail-btn', href: '../p1/', title: t('p2.p1'), 'aria-label': t('p2.p1') }, icon('sword', 2)),
      h('span', { class: 'rail-knot' }, icon('knot', 3), h('span', { class: 'tassel' })));
  }
  function railBtn(child, label, onClick) {
    return h('button', { class: 'rail-btn', title: label, 'aria-label': label, onclick: onClick }, child);
  }

  function paintRibbons() {
    ribbons.replaceChildren(...TABS.map((tab) => {
      const active = current?.id === tab.id;
      const glyph = tab.icon === 'fairy' ? fairyHD(app.fairy(), 1) : icon(tab.icon, 2);
      return h('button', {
        class: `ribbon ${active ? 'active' : ''} ${tab.locked ? 'locked' : ''}`,
        'aria-current': active ? 'page' : null,
        title: tab.locked ? app.t('p2.sealed') : null,
        onclick: () => (tab.locked ? app.toast(app.t('p2.sealed')) : go(tab.id)),
      },
      h('span', { class: 'rb-icon' }, glyph),
      h('span', { class: 'rb-label' }, app.t(`p2.${tab.id}`)),
      tab.locked && h('span', { class: 'rb-lock' }, icon('lock', 1)));
    }));
  }

  function render(view) {
    view.onShow?.();
    return view.render();
  }

  function go(id) {
    if (flipping || current?.id === id) return;
    const prev = current;
    const view = views[id];
    const forward = !prev || TABS.findIndex((x) => x.id === id) > TABS.findIndex((x) => x.id === prev.id);
    current = view;
    app.pageNo += forward ? 2 : -2;
    const { left, right } = render(view);
    paintRibbons();
    if (location.hash.slice(1) !== id) history.replaceState(null, '', `#${id}`);
    show(left, right, prev ? (forward ? 'fwd' : 'bwd') : null);
  }

  // A view asks to turn to its next page (e.g. next trial).
  function turnPage(mutate) {
    if (flipping) return;
    mutate();
    app.pageNo += 2;
    const { left, right } = current.render();
    show(left, right, 'fwd');
  }

  function show(left, right, dir) {
    pages.dataset.first = current.mobileFirst ?? 'left'; // phones show one column: which page leads
    if (!dir || reducedMotion()) {
      leftEl.replaceChildren(left);
      rightEl.replaceChildren(right);
      return;
    }
    if (!wide()) {
      leftEl.replaceChildren(left);
      rightEl.replaceChildren(right);
      pages.classList.remove('slide-in');
      void pages.offsetWidth;
      pages.classList.add('slide-in');
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    flipping = true;
    const forward = dir === 'fwd';
    const front = cloneWithCanvas(forward ? rightEl : leftEl);
    front.classList.add('leaf-face', 'front');
    const back = h('section', { class: `page ${forward ? 'left' : 'right'} leaf-face back` }, cloneWithCanvas(forward ? left : right));
    const leaf = h('div', { class: `leaf ${forward ? 'fwd' : 'bwd'}`, 'aria-hidden': 'true' }, front, back);
    const shadow = h('div', { class: `turn-shadow ${forward ? 'fwd' : 'bwd'}`, 'aria-hidden': 'true' });
    pages.append(shadow, leaf);
    (forward ? rightEl : leftEl).replaceChildren(forward ? right : left);
    requestAnimationFrame(() => requestAnimationFrame(() => { leaf.classList.add('turn'); shadow.classList.add('turn'); }));
    setTimeout(() => (forward ? leftEl : rightEl).replaceChildren(forward ? left : right), FLIP_MS / 2);
    setTimeout(() => { leaf.remove(); shadow.remove(); flipping = false; }, FLIP_MS + 60);
  }

  function repaint() {
    if (!current || flipping) return;
    const { left, right } = current.render();
    leftEl.replaceChildren(left);
    rightEl.replaceChildren(right);
  }

  function refreshChrome() {
    paintRail();
    paintRibbons();
    repaint();
  }

  paintRail();
  return { go, turnPage, repaint, refreshChrome, get current() { return current; } };
}
