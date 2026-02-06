// Game engine tests (Stack + Retry integration)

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
    expect(validateMove).toHaveBeenCalledTimes(1);
    expect(game.size()).toBe(0);
    expect(game.history()).toEqual([]);
  });

  test('does not mutate history when transient failures exhaust attempts', async () => {
    const validateMove = jest.fn().mockRejectedValue(new Error('always transient'));
    const game = createGame({
      validateMove,
      retryOptions: { maxAttempts: 3, baseDelay: 0 },
    });

    await expect(game.play('X')).rejects.toThrow('always transient');
    expect(validateMove).toHaveBeenCalledTimes(3);
    expect(game.size()).toBe(0);
    expect(game.history()).toEqual([]);
  });
});
