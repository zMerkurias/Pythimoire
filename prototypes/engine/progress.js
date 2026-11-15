// Learner progress: shape, migration, and a storage adapter.
// Demo uses localStorage; production swaps the adapter for IndexedDB + sync without touching callers.

export const SCHEMA_VERSION = 1;

export function initialProgress() {
  return {
    schema_version: SCHEMA_VERSION,
    xp: 0,
    fairy: 'lumi',
    seen: {}, // trialId -> { tries, correct, independent, maxHint }
    echoQueue: [], // trial ids missed and waiting for a reworded retry
    stats: { answered: 0, independent: 0, assisted: 0, bossesWon: 0, bossesLost: 0 },
    chronicle: [], // newest first: { t, kind, text }
  };
}

// Accept anything; return a valid progress object. Unknown or broken fields fall back to defaults.
export function migrate(raw) {
  const base = initialProgress();
  if (!raw || typeof raw !== 'object') return base;
  const out = { ...base, ...raw, stats: { ...base.stats, ...(raw.stats || {}) } };
  if (!Number.isFinite(out.xp) || out.xp < 0) out.xp = 0;
  if (typeof out.fairy !== 'string') out.fairy = base.fairy;
  if (!out.seen || typeof out.seen !== 'object') out.seen = {};
  if (!Array.isArray(out.echoQueue)) out.echoQueue = [];
  out.echoQueue = out.echoQueue.filter((id) => typeof id === 'string');
  if (!Array.isArray(out.chronicle)) out.chronicle = [];
  out.schema_version = SCHEMA_VERSION;
  return out;
}

export function createStore(storage, key) {
  return {
    load() {
      try {
        const text = storage?.getItem(key);
        return migrate(text ? JSON.parse(text) : null);
      } catch {
        return initialProgress();
      }
    },
    save(progress) {
      try {
        storage?.setItem(key, JSON.stringify(progress));
        return true;
      } catch {
        return false;
      }
    },
    clear() {
      try {
        storage?.removeItem(key);
      } catch {
        /* storage blocked: nothing to clear */
      }
    },
  };
}

export function addChronicle(progress, kind, text, max = 30) {
  progress.chronicle.unshift({ t: Date.now(), kind, text });
  progress.chronicle.length = Math.min(progress.chronicle.length, max);
}
