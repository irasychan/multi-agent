## Assessment
The failing test is straightforward: `tests/game.test.js` requires `../src/game`, and that module does not exist yet. The test contract defines a small stateful engine:

- `createGame({ validateMove, retryOptions })` returns `{ play, undo, peek, size, history }`.
- `play(move)` is async, uses `retry()` to tolerate transient `validateMove` rejections, and only records a move when validation resolves `true`.
- `undo()` is LIFO and must not break `peek()/size()/history()`.
- `history()` must return an ordered array snapshot; because `Stack` has private storage, `src/game.js` cannot derive this from `Stack` alone.

Separately, the product intent wants a minimal Vite+React UI that can call this engine; the main integration risk is CJS (`src/`) vs ESM (Vite/React).

## Proposed Approach
1. Add `src/game.js` (CommonJS) that composes `Stack` + `retry`:
   - Maintain a `Stack` instance for `peek/undo/size` semantics.
   - Maintain a parallel `acceptedMoves` array for `history()`; push/pop in lockstep.
   - `play(move)`: `const ok = await retry(() => validateMove(move), retryOptions)`; if `ok !== true`, throw `Error('Invalid move')` without mutating; otherwise push to both and return `move`.

2. Add a minimal Vite+React scaffold under `web/` that demonstrates calling `createGame()`:
   - Keep the engine instance stable with `useRef`.
   - After `play()`/`undo()`, read selectors (`history/peek/size`) and put the snapshot into React state for rendering.

3. Make the CJS engine importable from the Vite app without new deps:
   - Update `vite.config.js` to set `root: 'web'` and add a `resolve.alias` (e.g. `@engine -> <repo>/src/game.js`).
   - Add `optimizeDeps.include: ['@engine']` so Vite pre-bundles the CommonJS engine into browser-friendly ESM.
   - In UI code, default-import and destructure (`import engine from '@engine'; const { createGame } = engine;`) to avoid named-export edge cases.

4. (Optional but practical) Add a no-op `scripts/generate_consensus_snapshot.cjs` so `npm run dev` / `npm run build` stop failing on the missing snapshot script.

## Action Level
[X] Accept / [ ] Concern / [ ] Objection / [ ] Block / [ ] Veto

## Rationale
This is the smallest change set that (a) makes Jest green by implementing exactly what the tests assert, (b) keeps `src/stack.js` and `src/retry.js` unchanged, and (c) provides a minimal, working Vite+React entry point without leaking React concerns into `src/` or adding dependencies. The only non-test risk is the CJS/ESM boundary; pre-bundling via Vite `optimizeDeps` plus default-import is the lowest-effort guardrail.
