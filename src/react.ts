import { useSyncExternalStore } from 'react';
import type { Atom, AtomMap, Store, StoreState } from './core.js';

export function useAtom<T>(a: Atom<T>): [T, Atom<T>['set']] {
  const value = useSyncExternalStore(
    (cb) => a.subscribe(() => cb()),
    a.get,
    a.get,
  );
  return [value, a.set.bind(a)];
}

export function useStore<T extends AtomMap>(store: Store<T>): StoreState<T> {
  return useSyncExternalStore(
    (cb) => store.subscribe(() => cb()),
    store.getState,
    store.getState,
  );
}

export function useStoreSelector<T extends AtomMap, U>(
  store: Store<T>,
  selector: (state: StoreState<T>) => U,
): U {
  return useSyncExternalStore(
    (cb) => store.subscribe(() => cb()),
    () => selector(store.getState()),
    () => selector(store.getState()),
  );
}
