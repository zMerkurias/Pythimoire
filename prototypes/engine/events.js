// Tiny event bus. Systems (Chronicle, HUD, toasts) listen; they never call each other.
export function createBus() {
  const handlers = new Map();
  return {
    on(type, fn) {
      if (!handlers.has(type)) handlers.set(type, new Set());
      handlers.get(type).add(fn);
      return () => handlers.get(type).delete(fn);
    },
    emit(type, payload) {
      handlers.get(type)?.forEach((fn) => fn(payload));
      handlers.get('*')?.forEach((fn) => fn({ type, ...payload }));
    },
  };
}
