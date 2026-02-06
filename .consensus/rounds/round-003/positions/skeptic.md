## Assessment
The current failure is purely structural: `tests/game.test.js` requires `../src/game`, but `src/game.js` does not exist (or does not export `createGame`). The tests imply a small, stateful engine API where `play()` is async, validated via `retry()` on transient errors (rejections), and accepted moves are recorded with LIFO undo semantics via `Stack`.

The non-obvious requirement is `history()`: because `src/stack.js` uses private fields, `createGame()` cannot introspect the stack to produce an ordered list. That forces `src/game.js` to maintain its own ordered history in addition to using `Stack` for `peek()/undo()/size()`.

## Proposed Approach
- Implement `src/game.js` as CommonJS exporting `{ createGame }`.
- Internals: keep a `Stack` instance plus an `acceptedMoves` array as the canonical ordered history; on successful `play(move)`, push to both; on `undo()`, pop from stack and also pop from the array (asserting they stay in sync).
- Validation: `play(move)` calls `retry(() => validateMove(move), retryOptions)` and treats only a resolved `true` as accepted; resolved `false` throws `Error('Invalid move')` and must not mutate state.
- API surface matching tests: `play`, `undo`, `peek`, `size`, `history` where `history()` returns a defensive copy (not the internal array).
- React integration risk: Vite/React is ESM; importing a local CommonJS module can be brittle for named exports. Prefer a tiny ESM wrapper in `web/` that default-imports the CJS module and re-exports `createGame`, and keep the engine instance stable via `useRef` to avoid resetting history on re-render.

## Action Level
[ ] Accept / [X] Concern / [ ] Objection / [ ] Block / [ ] Veto

## Rationale
- State divergence is the main failure mode: duplicating history in both `Stack` and an array is necessary (Stack is opaque), but it is easy to accidentally mutate one without the other, especially on error paths. A simple invariant check on `undo()` (and possibly after successful `play()`) prevents silent corruption.
- Retry semantics can be accidentally wrong in a way tests won’t catch: if invalid moves (`validateMove` resolves `false`) are implemented by throwing inside the retried function, the engine will retry “invalid” moves and call `validateMove` multiple times. That is wasted work and can cause surprising side effects.
- Minimal extra regression tests I’d add (only if we’ve seen these bugs in discussion/implementation):
  1) invalid move does not retry: `validateMove` called exactly once when it resolves `false`.
  2) exhausted transient failures do not mutate: when `validateMove` rejects for all attempts, `play()` rejects and `size()/history()` remain unchanged.
- React/ESM interop is a real integration cliff; a wrapper module is a low-cost guardrail that avoids “works in Jest, breaks in Vite” surprises.
