# Round 003: React Game Using Stack + Retry

## Failing Test

```javascript
const { createGame } = require('../src/game');

describe('createGame', () => {
  test('records accepted moves in a stack and can undo (LIFO)', async () => {
    const validateMove = jest.fn().mockResolvedValue(true);
    const game = createGame({
      validateMove,
      retryOptions: { maxAttempts: 3, baseDelay: 0 },
    });

    await game.play('A');
    await game.play('B');

    expect(game.peek()).toBe('B');
    expect(game.size()).toBe(2);
    expect(game.history()).toEqual(['A', 'B']);

    expect(game.undo()).toBe('B');
    expect(game.peek()).toBe('A');
    expect(game.size()).toBe(1);
    expect(game.history()).toEqual(['A']);
  });

  test('uses retry() when validateMove fails transiently', async () => {
    const validateMove = jest.fn()
      .mockRejectedValueOnce(new Error('transient 1'))
      .mockRejectedValueOnce(new Error('transient 2'))
      .mockResolvedValue(true);

    const game = createGame({
      validateMove,
      retryOptions: { maxAttempts: 3, baseDelay: 0 },
    });

    await expect(game.play('X')).resolves.toBe('X');
    expect(validateMove).toHaveBeenCalledTimes(3);
    expect(game.peek()).toBe('X');
  });

  test('rejects invalid moves without changing history', async () => {
    const validateMove = jest.fn().mockResolvedValue(false);
    const game = createGame({
      validateMove,
      retryOptions: { maxAttempts: 3, baseDelay: 0 },
    });

    await expect(game.play('NOPE')).rejects.toThrow('Invalid move');
    expect(game.size()).toBe(0);
    expect(game.history()).toEqual([]);
  });
});
```

## Context

We want a simple React app (Vite) that contains a small "game" UI demonstrating and validating the value of our existing core utilities:

- `src/stack.js` (LIFO history + undo)
- `src/retry.js` (robust async validation with transient failures)

This round is primarily about defining a small, testable game engine (Node/Jest) that the React UI can call into.

## Constraints

- Keep `src/stack.js` and `src/retry.js` behavior unchanged.
- Add a new module `src/game.js` (CommonJS) that composes Stack + retry.
- Add a minimal Vite+React UI (likely under `web/`) that uses `createGame()`.
- Keep tests fast/deterministic (no real delays; use `baseDelay: 0` in unit tests).
- Avoid new dependencies unless strictly necessary.

## Phase

- [X] Positions submitted
- [X] Discussion complete
- [X] Resolution reached
