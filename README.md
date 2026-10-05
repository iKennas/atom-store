# atom-store

A tiny global state library inspired by Zustand. Atoms hold single values, `createStore` groups them, and React hooks subscribe with `useSyncExternalStore`. Optional `persist` middleware writes snapshots to `localStorage`; `devtools` is a no-op stub you can swap for real instrumentation.

The core runtime (`src/core.ts`) compiles to under 1 KB.

## Features

- Atoms with `get`, `set`, and `subscribe`
- Multi-atom stores with aggregated state
- React hooks: `useAtom`, `useStore`, `useStoreSelector`
- Persist middleware with pluggable storage
- Devtools hook stub (safe no-op)

## Example

```typescript
import { atom, createStore, persist, useAtom } from 'atom-store';

const countAtom = persist(atom(0), { key: 'count' });
const store = createStore({ count: countAtom, user: atom<string | null>(null) });

function Counter() {
  const [count, setCount] = useAtom(countAtom);
  return <button onClick={() => setCount((n) => n + 1)}>{count}</button>;
}
```

## Development

```bash
npm install
npm run build
npm test
npm run size   # verifies dist/core.js < 1 KB
```

## License

MIT
