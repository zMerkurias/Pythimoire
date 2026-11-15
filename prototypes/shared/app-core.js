// UI-independent app core shared by every prototype skin:
// pack loading, progress store, event bus, Chronicle, fairy voice, prefs.
import { createBus } from '../engine/events.js';
import { createStore, addChronicle, initialProgress } from '../engine/progress.js';
import { fairyLine } from '../engine/hints.js';
import { validatePack } from '../engine/pack.js';
import { safeStorage } from './dom.js';
import { makeT } from './strings.js';

const STORE_KEY = 'pythimoire.demo.v1';
const PREFS_KEY = 'pythimoire.demo.prefs';

export async function createCore({ packUrl }) {
  const pack = await fetch(packUrl).then((r) => {
    if (!r.ok) throw new Error(`Could not load ${packUrl} (${r.status})`);
    return r.json();
  });
  const errors = validatePack(pack);
  if (errors.length) throw new Error(`Content pack invalid:\n${errors.join('\n')}`);

  const storage = safeStorage();
  const store = createStore(storage, STORE_KEY);
  let progress = store.load();
  if (!pack.fairies.some((f) => f.id === progress.fairy)) progress.fairy = pack.fairies[0].id;

  const prefs = readPrefs(storage);
  const bus = createBus();
  const t = makeT(() => prefs.lang);
  const listeners = new Set();
  let saveWarned = false;

  const app = {
    pack,
    bus,
    t,
    prefs,
    get progress() { return progress; },
    fairy: () => pack.fairies.find((f) => f.id === progress.fairy),
    line: (key, vars) => fairyLine(app.fairy(), key, vars),
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    commit(next, events = []) {
      progress = next;
      events.forEach((e) => bus.emit(e.type, e));
      persist();
      listeners.forEach((fn) => fn());
    },
    setFairy(id) {
      const p = structuredClone(progress);
      p.fairy = id;
      app.commit(p);
      bus.emit('fairy_changed', { fairy: app.fairy().name });
    },
    setPrefs(patch) {
      Object.assign(prefs, patch);
      try { storage?.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch { /* prefs are a convenience */ }
      applyPrefs(prefs);
      listeners.forEach((fn) => fn());
    },
    reset() {
      if (!confirm(t('g.resetAsk'))) return;
      store.clear();
      progress = initialProgress();
      location.hash = '';
      location.reload();
    },
    // Filled in by the skin:
    go: () => {},
    repaint: () => {},
    toast: () => {},
  };

  function persist() {
    if (!store.save(progress) && !saveWarned) {
      saveWarned = true;
      app.toast(t('toast.saveFail'));
    }
  }

  // Chronicle listens on the bus; features never write to it directly.
  const chronicle = (kind, text) => {
    const p = structuredClone(progress);
    addChronicle(p, kind, text);
    progress = p;
    persist();
  };
  bus.on('trial_answered', (e) => {
    if (e.correct && e.echo) chronicle('echo', t('chr.echo', { c: e.concept }));
    else if (e.correct && e.hintLevel === 0) chronicle('alone', t('chr.alone', { c: e.concept }));
    else if (!e.correct) chronicle('miss', t('chr.miss', { c: e.concept }));
  });
  bus.on('boss_won', (e) => chronicle('won', t('chr.won', { boss: e.boss })));
  bus.on('boss_lost', (e) => chronicle('lost', t('chr.lost', { boss: e.boss })));
  bus.on('rank_up', (e) => {
    chronicle('rank', t('chr.rank', { rank: `${e.rank.kanji} ${e.rank.name}` }));
    app.toast(t('toast.rank', { kanji: e.rank.kanji, rank: e.rank.name }), 'rank');
  });
  bus.on('fairy_changed', (e) => chronicle('fairy', t('chr.fairy', { fairy: e.fairy })));

  applyPrefs(prefs);
  return app;
}

function readPrefs(storage) {
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  const base = { mode: dark ? 'dark' : 'light', lang: 'en' };
  try {
    return { ...base, ...JSON.parse(storage?.getItem(PREFS_KEY) || '{}') };
  } catch {
    return base;
  }
}

function applyPrefs(prefs) {
  document.documentElement.dataset.mode = prefs.mode;
  document.documentElement.lang = prefs.lang;
}

// Global keys go to the current view, except when typing or when Enter targets a focused button.
export function bindViewKeys(getView) {
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest?.('input, textarea')) return;
    if (e.key === 'Enter' && e.target.closest?.('button')) return;
    getView()?.onKey?.(e);
  });
}
