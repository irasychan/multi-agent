# Pragmatist Position - Round 002: Retry with Exponential Backoff

## Assessment

The tests define clear requirements for a retry utility:

1. **Core retry logic**: Call function, catch errors, retry up to `maxAttempts`
2. **Success path**: Return result immediately on success, no unnecessary retries
3. **Failure path**: After exhausting attempts, throw the last caught error
4. **Timing**: Exponential backoff with formula `baseDelay * 2^retryIndex`
5. **Cap**: Optional `maxDelay` limits the maximum wait between retries

The timing assertions are tight but achievable:
- Test 4 expects 90-200ms for one 100ms delay
- Test 5 expects 380-500ms for delays of 100 + 150 + 150 = 400ms (with maxDelay capping)

This is a pure utility function with no external dependencies. The requirements are unambiguous.

## Proposed Approach

Ship the minimum implementation that passes all tests:

```javascript
async function retry(fn, options = {}) {
  const { maxAttempts = 3, baseDelay = 0, maxDelay = Infinity } = options;

  let lastError;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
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

module.exports = { retry };
```

Key decisions:
- **Simple loop**: Attempt counting is straightforward, no recursion needed
- **Delay before next attempt, not after failure**: We only delay if there's a next attempt coming
- **Math.pow for clarity**: Could use bit shifting but this is readable
- **Sensible defaults**: maxAttempts=3 is common, baseDelay=0 means no delay unless specified, maxDelay=Infinity means no cap unless specified

This is 15 lines of implementation. It's readable, testable, and does exactly what the tests require.

## Action Level

- [X] Accept - I support this approach
- [ ] Concern (0 HP) - Noting for record, but won't block
- [ ] Objection (1 HP) - This must be addressed before I accept
- [ ] Block (3 HP) - Forces restart of current round
- [ ] Veto (7 HP) - This approach is fundamentally wrong

## Rationale

This implementation directly maps to the test requirements:

1. Loop from 0 to maxAttempts
2. Try the function, return on success
3. Catch errors, store as lastError
4. If not the last attempt, calculate delay with exponential backoff (capped by maxDelay), wait, then continue
5. After loop exhaustion, throw lastError

There's no ambiguity here. The tests are specific about timing, and the formula `baseDelay * 2^attempt` with a `maxDelay` cap is standard exponential backoff.

**What might change my position:**
- If someone identifies an edge case not covered by tests (e.g., what if maxAttempts is 0 or negative?)
- If there's a compelling argument for a different API shape that still passes tests

But honestly, this is a well-specified utility. The tests define the behavior. Let's ship it and move on.
