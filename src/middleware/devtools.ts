import type { Atom, AtomMap, Store } from '../core.js';

export interface DevtoolsOptions {
  name?: string;
}

/** No-op devtools hook stub — swap for Redux DevTools in production apps. */
export function devtools<T extends AtomMap>(store: Store<T>, opts: DevtoolsOptions = {}): Store<T> {
  const label = opts.name ?? 'atom-store';
  return {
    ...store,
    set(key, value) {
      const prev = store.getState();
      store.set(key, value);
      emitDevtools(label, { type: `set/${String(key)}`, prev, next: store.getState() });
    },
  };
}

export function devtoolsAtom<T>(base: Atom<T>, name: string): Atom<T> {
  return {
    get: base.get,
    set(value) {
      const prev = base.get();
      base.set(value);
      emitDevtools(name, { type: 'set', prev, next: base.get() });
    },
    subscribe: base.subscribe,
  };
}

function emitDevtools(_label: string, _event: unknown): void {
  /* stub — intentionally empty */
}
