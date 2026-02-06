## Assessment
- The current failure is purely structural: `tests/game.test.js` requires `../src/game`, but `src/game.js` does not exist yet.
- The tests effectively define the engine contract: `createGame({ validateMove, retryOptions })` returns an object with `play()` (async), `undo()` (sync), and read-only selectors `peek()`, `size()`, `history()`.
- The React UI goal adds a second, non-test requirement: the engine must be callable from a browser bundle without dragging UI concerns into `src/` or making state management React-specific.

## Proposed Approach
- Keep `src/game.js` as a framework-agnostic, CommonJS “engine/controller” module that composes `Stack` and `retry` and exposes only domain operations + selectors.
- API shape (minimum):
  - `async play(move)` calls `retry(() => validateMove(move), retryOptions)`; on `true`, pushes `move` onto the internal `Stack` and returns `move`; on `false`, throws `Error('Invalid move')` without mutating history.
  - `undo()` pops from the internal `Stack` and returns the popped value.
  - `peek()`, `size()` forward to the stack.
  - `history()` returns a plain array snapshot suitable for rendering (not a reference to internal storage).
- React boundary: do not export hooks from `src/`. If the UI needs reactivity, add a tiny optional mechanism in the engine that stays framework-neutral:
  - either `onChange` callback passed into `createGame` (invoked after successful `play()` and `undo()`), or
  - `subscribe(listener)` + `getSnapshot()` so the UI can implement `useSyncExternalStore` in `web/` without the engine knowing React exists.

## Action Level
[ ] Accept / [ ] Concern / [X] Objection / [ ] Block / [ ] Veto

## Rationale
- Mixing React-specific state or hooks into `src/game.js` would collapse the module boundary, making the “engine” hard to reuse (Node tests, future UIs, CLI) and harder to bundle (CommonJS vs ESM/JSX concerns).
- A small imperative engine with immutable snapshots (`history()` / `getSnapshot()`) keeps tests deterministic and keeps UI code simple: React owns rendering + state updates; the engine owns sequencing, validation, and history semantics.
- Adding an optional `onChange`/`subscribe` layer is the smallest extension that preserves optionality: UIs that don’t need it ignore it; UIs that do can wire it up cleanly without new dependencies.
