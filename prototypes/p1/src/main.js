// Prototype 1 skin: flat pixel washi. Wiring only; rules live in ../../engine, app core in ../../shared.
import { createCore, bindViewKeys } from '../../shared/app-core.js';
import { rankFor, nextRank } from '../../engine/rules.js';
import { h } from '../../shared/dom.js';
import { createBook } from './ui/book.js';
import { grimoireView } from './ui/views/grimoire.js';
import { trainingView } from './ui/views/training.js';
import { bossView } from './ui/views/boss.js';
import { fairiesView } from './ui/views/fairies.js';

async function boot() {
  const app = await createCore({ packUrl: '../content/sample-pack.json' });
  app.toast = toast;

  const hud = createHud(app);
  const views = {
    grimoire: grimoireView(app),
    training: trainingView(app),
    boss: bossView(app),
    fairies: fairiesView(app),
  };
  const book = createBook(document.getElementById('book-root'), app, views);
  app.go = (id) => book.go(id);
  app.repaint = () => book.repaint();

  let lang = app.prefs.lang;
  app.onChange(() => {
    hud.update();
    if (app.prefs.lang !== lang) {
      lang = app.prefs.lang;
      book.refreshLabels();
    }
  });
  hud.update();

  const start = location.hash.slice(1);
  book.go(views[start] ? start : 'grimoire');
  window.addEventListener('hashchange', () => {
    const id = location.hash.slice(1);
    if (views[id]) book.go(id);
  });
  bindViewKeys(() => book.current);
}

function createHud(app) {
  const { prefs } = app;
  const rankEl = h('span', { class: 'hud-rank' });
  const bar = h('span');
  const xpEl = h('span', { class: 'hud-xp' });
  const themeBtn = h('button', { class: 'px-btn small', onclick: () => app.setPrefs({ mode: prefs.mode === 'dark' ? 'light' : 'dark' }) });
  const langBtn = h('button', { class: 'px-btn small', onclick: () => app.setPrefs({ lang: prefs.lang === 'en' ? 'vi' : 'en' }) });
  document.getElementById('hud').replaceChildren(
    h('div', { class: 'brand' }, h('span', { class: 'brand-seal' }, '秘'), h('span', { class: 'px-title' }, 'PYTHIMOIRE')),
    h('div', { class: 'hud-mid' }, rankEl, h('div', { class: 'xpbar' }, bar), xpEl),
    h('div', { class: 'hud-right' }, h('a', { class: 'px-btn small', href: '../p2/', title: 'Prototype 2' }, 'P2'), langBtn, themeBtn));
  return {
    update() {
      const ranks = app.pack.rules.ranks;
      const xp = app.progress.xp;
      const r = rankFor(xp, ranks);
      const n = nextRank(xp, ranks);
      rankEl.textContent = `${r.kanji} ${r.name}`;
      bar.style.width = `${n ? Math.round(((xp - r.xp) / (n.xp - r.xp)) * 100) : 100}%`;
      xpEl.textContent = `${xp} XP`;
      themeBtn.textContent = prefs.mode === 'dark' ? '紙' : '墨';
      themeBtn.title = app.t('hud.theme');
      langBtn.textContent = prefs.lang === 'en' ? 'VI' : 'EN';
      langBtn.title = app.t('hud.lang');
      document.getElementById('demo-note').textContent = app.t('demo');
    },
  };
}

function toast(text, kind = '') {
  const el = h('div', { class: `toast px-box ${kind}`, role: 'status' }, text);
  document.getElementById('toasts').append(el);
  setTimeout(() => el.classList.add('out'), 2600);
  setTimeout(() => el.remove(), 3200);
}

boot().catch((err) => {
  console.error(err);
  document.getElementById('book-root').replaceChildren(
    h('pre', { class: 'boot-error' }, `Could not open the grimoire.\n${err.message}`));
});
