# Architect Position - Round 002: Retry with Exponential Backoff

## Assessment

The tests define a retry utility with clear requirements:

1. **Core loop**: Execute async function up to `maxAttempts` times
2. **Success path**: Return immediately on first success (no unnecessary retries)
3. **Failure path**: Throw the last error after exhausting attempts
4. **Backoff strategy**: Exponential backoff with formula `baseDelay * 2^attempt`
5. **Delay cap**: Optional `maxDelay` to prevent unbounded wait times

This is fundamentally different from Round 001's Stack. The Stack was a **stateful data structure** with private fields protecting internal state. The retry utility is a **pure async function** - no state persists between calls. Different problems require different patterns.

### System Coherence

Looking at how this fits the broader system:

- **Stack**: Foundational data structure, class-based, stateful
- **Retry**: Utility function, functional, stateless

These represent two distinct patterns in our codebase:
1. Classes for stateful constructs (Stack, future Queue, Map wrappers, etc.)
2. Pure functions for utilities (retry, debounce, throttle, etc.)

This is the right separation. We should not force retry into a class just for consistency with Stack - that would be false consistency. True architectural coherence means using the right pattern for each problem domain.

### The Backoff Calculation

The tests reveal the expected backoff formula through the timing test:
- 1 failure with `baseDelay: 100` should wait ~100ms
- With `maxDelay: 150`, delays of 100, 200->150, 400->150 sum to 400ms

This means:
- Attempt 1: Execute immediately
- After failure: wait `baseDelay * 2^0` = baseDelay
- After 2nd failure: wait `baseDelay * 2^1` = baseDelay * 2
- And so on, capped at maxDelay

## Proposed Approach

A simple, readable implementation that makes the algorithm explicit:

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
```

### Design Decisions

1. **Destructure with defaults**: Makes the API self-documenting. No need to check for undefined options repeatedly.

2. **0-indexed attempts**: The loop uses `attempt` as the exponent directly, making the formula `baseDelay * 2^attempt` explicit in code.

3. **Guard delay on final attempt**: No point waiting after the last failure - we'll throw anyway. This avoids wasted time.

4. **Math.min for cap**: Clean way to enforce maxDelay without additional branching.

5. **Promise-based sleep**: The inline Promise is standard practice. No need to extract a `sleep` utility yet - that would be premature abstraction. If we later build debounce/throttle, we can extract it then.

6. **Preserve original error**: The test expects `'always fails'` to be the thrown message. We throw the actual last error, not a wrapped version.

### What I Deliberately Did NOT Add

- **Jitter**: The tests don't require it. Adding randomization would break the timing assertions.
- **Retry condition callback**: Tests don't need conditional retry logic (e.g., "only retry on 5xx errors").
- **onRetry hook**: No test asserts on callbacks being fired.
- **AbortController support**: Not in requirements.

These are all reasonable future extensions, but adding them now would be over-engineering. The tests define the contract; we implement the contract.

### Maintenance Burden

This implementation is:
- **~15 lines** of straightforward code
- **Zero dependencies**
- **Easily extensible** - adding jitter, hooks, or abort logic later won't require restructuring

In 6 months, any developer can read this and understand it immediately. That's the goal.

## Action Level

- [X] Accept - I support this approach
- [ ] Concern (0 HP) - Noted for record
- [ ] Objection (1 HP) - Must be addressed
- [ ] Block (3 HP) - Cannot proceed as proposed
- [ ] Veto (7 HP) - Approach is fundamentally flawed

## Rationale

This is a well-defined utility with clear tests that specify exact behavior. The implementation I've proposed:

1. **Passes all tests** - The timing math works out correctly
2. **Uses the right pattern** - A pure function, not a forced class
3. **Maintains system coherence** - Establishes that utilities are functions, data structures are classes
4. **Preserves optionality** - Easy to extend without breaking existing callers

There are no architectural concerns here. The tests are reasonable, the implementation is straightforward, and this utility will serve the system well for API calls and database connections as described in the trigger.

The only potential discussion point is whether we want to establish conventions early (like jitter being opt-out, or a standard hook interface), but I believe that's premature. Build what's tested, extend when needed.

I see no reason to block or object. This is the kind of utility that should reach consensus quickly - it's well-scoped, well-tested, and well-understood.
