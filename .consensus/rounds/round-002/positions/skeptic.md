# Skeptic Position - Round 002: Retry with Exponential Backoff

## Assessment

The tests establish basic retry behavior but leave significant failure modes untested. Here's what the tests require:

1. Return immediately on success (no unnecessary calls)
2. Retry up to `maxAttempts` on failure
3. Throw the last error after exhausting attempts
4. Wait `baseDelay * 2^n` between retries (where n starts at 0)
5. Cap delays at `maxDelay` when specified

### Critical Gaps in Test Coverage

**1. Invalid Input Handling**
- What happens with `maxAttempts: 0`? Should it try once or throw?
- What about `maxAttempts: -1` or `maxAttempts: undefined`?
- No test for missing `options` parameter entirely
- Negative `baseDelay` or `maxDelay`?

**2. Function Argument Passthrough**
- All tests call `fn()` with no arguments
- Real usage: `retry(() => fetchUser(userId), opts)` works, but what about `retry(fetchUser, opts, userId)`?
- We need to decide and test the API contract

**3. Synchronous Exceptions**
- Tests use `mockRejectedValue` (Promise rejection)
- What if `fn` throws synchronously before returning a Promise?
- This is a real failure mode: `const fn = () => { throw new Error('sync'); }`

**4. Non-Error Rejections**
- Tests only reject with `Error` objects
- What if someone rejects with a string: `Promise.reject('failed')`?
- The "throw last error" behavior should preserve whatever was rejected

**5. Default Values**
- No test establishes what defaults should be used
- If I call `retry(fn)` with no options, what happens?
- If I call `retry(fn, { maxAttempts: 3 })` without `baseDelay`, what's the delay?

**6. The Thundering Herd Problem**
- Pure exponential backoff causes synchronized retries when many clients fail together
- Production systems add jitter (random variance) to spread out retry attempts
- Not required by tests, but this is a known failure mode at scale

### What Could Break in Production

The context says this will be used for "API calls, database connections, and other operations that may fail temporarily." Consider:

1. **API rate limiting**: Pure exponential backoff without jitter means all rate-limited clients retry at the same moment, causing another rate limit.

2. **Database connection pools**: If `fn` throws synchronously (connection pool exhausted before async operation begins), does retry handle it?

3. **Timeout integration**: No `timeout` option per attempt. A hanging request blocks the entire retry sequence.

## Proposed Approach

Implement the core requirements first, but **document and test the edge cases**:

```javascript
async function retry(fn, options = {}) {
  const {
    maxAttempts = 3,
    baseDelay = 1000,
    maxDelay = Infinity,
  } = options;

  if (maxAttempts < 1) {
    throw new Error('maxAttempts must be at least 1');
  }

  let lastError;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      // Handles both sync returns and async promises
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt < maxAttempts - 1) {
        const delay = Math.min(baseDelay * Math.pow(2, attempt), maxDelay);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
}
```

### Minimum Additional Tests Required

Before I can accept, we need tests for:

1. **Synchronous throws**: Verify `retry` catches `throw new Error()` not just `Promise.reject()`
2. **Default options**: Verify behavior with `retry(fn)` or `retry(fn, {})`
3. **Invalid maxAttempts**: Verify `maxAttempts: 0` either throws or is handled sensibly

### Nice to Have (Not Blocking)

- Jitter support for production use
- `onRetry` callback for observability
- Per-attempt timeout

## Action Level
- [ ] Accept - I support this approach
- [ ] Concern (0 HP) - Noting for record, but won't block
- [X] Objection (1 HP) - This must be addressed before I accept
- [ ] Block (3 HP) - Cannot proceed as currently proposed
- [ ] Veto (7 HP) - This approach is fundamentally wrong

## Rationale

I'm raising an objection because the current test suite doesn't verify behavior for **synchronous exceptions** - a real failure mode in production. The tests only use `mockRejectedValue()`, which creates Promise rejections. But real code throws synchronously all the time:

```javascript
function fetchUser(id) {
  if (!id) throw new Error('id required'); // Sync throw
  return fetch(`/users/${id}`);            // Async
}
```

If our retry utility only handles rejected Promises and not synchronous throws, it will fail silently in production.

**What would change my position:**
- A test demonstrating that synchronous throws are caught and retried would resolve my objection
- Alternatively, explicit documentation that sync throws are NOT supported (and rationale) would let me downgrade to Concern

**What I'm NOT blocking on:**
- Jitter (nice-to-have for scale, not required for correctness)
- onRetry callback (observability, not correctness)
- Timeout (separate concern, can be composed)
- Default value tests (important but less critical - missing defaults fail loudly)

The synchronous throw case is my line. Everything else I can concede on with documentation.
