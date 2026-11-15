// Prototype 2 skin: illustrated HD-pixel grimoire. Same engine, pack and app core as prototype 1.
import { createCore, bindViewKeys } from '../../shared/app-core.js';
import { h } from '../../shared/dom.js';
import { installTextures } from './kit/textures.js';
import { createBook } from './ui/book.js';
import { homeView } from './ui/views/home.js';
import { trialsView } from './ui/views/trials.js';
import { bestiaryView } from './ui/views/bestiary.js';
import { fairiesView } from './ui/views/fairies.js';

async function boot() {
  installTextures();
  const app = await createCore({ packUrl: '../content/sample-pack.json' });
  app.toast = toast;

  const views = {
    home: homeView(app),
    trials: trialsView(app),
    bestiary: bestiaryView(app),
    fairies: fairiesView(app),
  };
  const book = createBook(document.getElementById('root'), app, views);
  app.go = (id) => book.go(id);
  app.repaint = () => book.repaint();
  app.turnPage = (mutate) => book.turnPage(mutate);

  let chrome = `${app.prefs.lang}|${app.prefs.mode}|${app.progress.fairy}`;
  app.onChange(() => {
    const now = `${app.prefs.lang}|${app.prefs.mode}|${app.progress.fairy}`;
    if (now !== chrome) {
      chrome = now;
      book.refreshChrome();
    }
  });

  const start = location.hash.slice(1);
  book.go(views[start] ? start : 'home');
  window.addEventListener('hashchange', () => {
    const id = location.hash.slice(1);
    if (views[id]) book.go(id);
  });
  bindViewKeys(() => book.current);
}

function toast(text, kind = '') {
  const el = h('div', { class: `toast fr fr-dark ${kind}`, role: 'status' }, text);
  document.getElementById('toasts').append(el);
  setTimeout(() => el.classList.add('out'), 2600);
  setTimeout(() => el.remove(), 3200);
}

boot().catch((err) => {
  console.error(err);
  document.getElementById('root').replaceChildren(h('pre', { class: 'boot-error' }, `Could not open the grimoire.\n${err.message}`));
});
