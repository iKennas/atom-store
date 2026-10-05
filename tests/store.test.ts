import { describe, expect, it, vi } from 'vitest';
import { atom, createStore } from '../src/core.js';
import { devtools, devtoolsAtom } from '../src/middleware/devtools.js';
import { persist } from '../src/middleware/persist.js';

describe('atom', () => {
  it('reads and writes value', () => {
    const count = atom(0);
    expect(count.get()).toBe(0);
    count.set(1);
    expect(count.get()).toBe(1);
  });

  it('supports functional updates', () => {
    const count = atom(1);
    count.set((n) => n + 1);
    expect(count.get()).toBe(2);
  });

  it('notifies subscribers', () => {
    const count = atom(0);
    const spy = vi.fn();
    const unsub = count.subscribe(spy);
    count.set(1);
    expect(spy).toHaveBeenCalledWith(1, 0);
    unsub();
    count.set(2);
    expect(spy).toHaveBeenCalledTimes(1);
  });
});

describe('createStore', () => {
  it('aggregates atoms', () => {
    const store = createStore({ count: atom(0), label: atom('hi') });
    expect(store.getState()).toEqual({ count: 0, label: 'hi' });
    store.set('count', 5);
    expect(store.get('count')).toBe(5);
  });

  it('subscribes to any atom change', () => {
    const store = createStore({ count: atom(0) });
    const spy = vi.fn();
    store.subscribe(spy);
    store.set('count', 3);
    expect(spy).toHaveBeenCalledWith({ count: 3 });
  });
});

describe('persist middleware', () => {
  it('hydrates and snapshots to storage', () => {
    const mem = new Map<string, string>();
    const storage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => {
        mem.set(k, v);
      },
    };
    const base = atom(0);
    const saved = persist(base, { key: 'count', storage });
    saved.set(7);
    expect(mem.get('count')).toBe('7');

    const fresh = atom(0);
    persist(fresh, { key: 'count', storage });
    expect(fresh.get()).toBe(7);
  });
});

describe('devtools middleware', () => {
  it('wraps store and atom without throwing', () => {
    const store = devtools(createStore({ n: atom(1) }), { name: 'demo' });
    store.set('n', 2);
    expect(store.get('n')).toBe(2);

    const a = devtoolsAtom(atom('x'), 'label');
    a.set('y');
    expect(a.get()).toBe('y');
  });
});
