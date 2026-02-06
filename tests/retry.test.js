// Retry utility tests

const { retry } = require('../src/retry');

describe('retry', () => {
  test('returns result on first success', async () => {
    const fn = jest.fn().mockResolvedValue('success');

    const result = await retry(fn, { maxAttempts: 3 });

    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('retries on failure and returns eventual success', async () => {
    const fn = jest.fn()
      .mockRejectedValueOnce(new Error('fail 1'))
      .mockRejectedValueOnce(new Error('fail 2'))
      .mockResolvedValue('success');

    const result = await retry(fn, { maxAttempts: 3 });

    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(3);
  });

  test('throws after exhausting all attempts', async () => {
    const fn = jest.fn().mockRejectedValue(new Error('always fails'));

    await expect(retry(fn, { maxAttempts: 3 }))
      .rejects.toThrow('always fails');

    expect(fn).toHaveBeenCalledTimes(3);
  });

  test('waits between retries with exponential backoff', async () => {
    const fn = jest.fn()
      .mockRejectedValueOnce(new Error('fail'))
      .mockResolvedValue('success');

    const start = Date.now();
    await retry(fn, { maxAttempts: 3, baseDelay: 100 });
    const elapsed = Date.now() - start;

    // Should have waited ~100ms before second attempt
    expect(elapsed).toBeGreaterThanOrEqual(90);
    expect(elapsed).toBeLessThan(200);
  });

  test('respects maxDelay cap', async () => {
    const fn = jest.fn()
      .mockRejectedValueOnce(new Error('fail 1'))
      .mockRejectedValueOnce(new Error('fail 2'))
      .mockRejectedValueOnce(new Error('fail 3'))
      .mockResolvedValue('success');

    const start = Date.now();
    await retry(fn, { maxAttempts: 4, baseDelay: 100, maxDelay: 150 });
    const elapsed = Date.now() - start;

    // Delays would be: 100, 200->150, 400->150 = 400ms total (capped)
    // Without cap: 100 + 200 + 400 = 700ms
    expect(elapsed).toBeGreaterThanOrEqual(380);
    expect(elapsed).toBeLessThan(500);
  });
});
