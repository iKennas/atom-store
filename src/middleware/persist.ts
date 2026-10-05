import type { Atom } from '../core.js';

export interface PersistOptions<T> {
  key: string;
  storage?: Pick<Storage, 'getItem' | 'setItem'>;
  serialize?: (value: T) => string;
  deserialize?: (raw: string) => T;
}

export function persist<T>(base: Atom<T>, opts: PersistOptions<T>): Atom<T> {
  const storage = opts.storage ?? globalThis.localStorage;
  const serialize = opts.serialize ?? JSON.stringify;
  const deserialize = opts.deserialize ?? JSON.parse;

  if (storage) {
    const raw = storage.getItem(opts.key);
    if (raw != null) {
      try {
        base.set(deserialize(raw) as T);
      } catch {
        /* ignore corrupt snapshots */
      }
    }
  }

  return {
    get: base.get,
    set(value: T | ((prev: T) => T)) {
      base.set(value);
      if (storage) {
        storage.setItem(opts.key, serialize(base.get()));
      }
    },
    subscribe: base.subscribe,
  };
}
