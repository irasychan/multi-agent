# Pragmatist Position - Round 001: Stack Data Structure

## Assessment

The tests require a basic Stack implementation with four methods:
- `push(item)` - add to top
- `pop()` - remove and return top (throw if empty)
- `peek()` - return top without removing
- `size()` - return element count

Currently failing because `src/stack.js` contains only a stub class with no implementation. This is a textbook data structure with well-defined semantics.

## Proposed Approach

Use a JavaScript array as internal storage. Arrays already have LIFO-compatible `push()` and `pop()`. This is the minimum code to pass all tests:

```javascript
class Stack {
  constructor() {
    this.items = [];
  }

  push(item) {
    this.items.push(item);
  }

  pop() {
    if (this.items.length === 0) {
      throw new Error('Stack is empty');
    }
    return this.items.pop();
  }

  peek() {
    return this.items[this.items.length - 1];
  }

  size() {
    return this.items.length;
  }
}

module.exports = { Stack };
```

**Why this approach:**
1. **Uses native array operations** - No reinventing the wheel. `Array.push()` and `Array.pop()` are O(1) and battle-tested.
2. **Minimal code** - Under 25 lines. Easy to read, easy to verify.
3. **Passes all four tests** - LIFO order, empty stack error, peek behavior, size tracking.
4. **No external dependencies** - Just JavaScript.

## Action Level

- [X] Accept - I support this approach
- [ ] Concern (0 HP) - Noting for record, but won't block
- [ ] Objection (1 HP) - This must be addressed before I accept
- [ ] Block (3 HP) - Cannot proceed as currently proposed
- [ ] Veto (7 HP) - This approach is fundamentally wrong

## Rationale

This is the fastest path to green. The tests define exactly what we need, and this implementation satisfies every requirement with no unnecessary complexity.

I see no reason to:
- Add capacity limits (not in tests)
- Use a linked list (arrays are faster for this use case in JS)
- Add isEmpty() helper (not in tests)
- Make it generic/typed (not required)

If future tests demand additional behavior, we add it then. Right now, the goal is passing these four tests with clean, simple code.

Ship it.
