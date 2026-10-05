export type Listener<T> = (value: T, prev: T) => void;

export interface Atom<T> {
  get(): T;
  set(value: T | ((prev: T) => T)): void;
  subscribe(listener: Listener<T>): () => void;
}

export function atom<T>(initial: T): Atom<T> {
  let v = initial;
  const subs = new Set<Listener<T>>();
  return {
    get: () => v,
    set(n) {
      const next = typeof n === 'function' ? (n as (p: T) => T)(v) : n;
      if (!Object.is(next, v)) {
        const prev = v;
        v = next;
        subs.forEach((fn) => fn(v, prev));
      }
    },
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
  };
}

export type AtomMap = Record<string, Atom<unknown>>;

export type StoreState<T extends AtomMap> = {
  [K in keyof T]: T[K] extends Atom<infer U> ? U : never;
};

export interface Store<T extends AtomMap> {
  getState(): StoreState<T>;
  get<K extends keyof T>(key: K): StoreState<T>[K];
  set<K extends keyof T>(key: K, value: StoreState<T>[K] | ((prev: StoreState<T>[K]) => StoreState<T>[K])): void;
  subscribe(listener: (state: StoreState<T>) => void): () => void;
}

export function createStore<T extends AtomMap>(atoms: T): Store<T> {
  const getState = (): StoreState<T> => {
    const s = {} as StoreState<T>;
    for (const k in atoms) s[k] = atoms[k].get() as StoreState<T>[typeof k];
    return s;
  };
  return {
    getState,
    get: (key) => atoms[key].get() as StoreState<T>[typeof key],
    set: (key, value) => atoms[key].set(value as never),
    subscribe: (listener) => {
      const run = () => listener(getState());
      const unsubs = Object.values(atoms).map((a) => a.subscribe(run));
      return () => unsubs.forEach((u) => u());
    },
  };
}
