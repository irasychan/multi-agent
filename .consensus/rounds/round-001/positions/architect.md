# Architect Position - Round 001: Stack Data Structure

## Assessment

The tests require a classic Stack implementation with four operations:
- `push(item)` - add to top
- `pop()` - remove and return top (throws 'Stack is empty' if empty)
- `peek()` - return top without removing
- `size()` - return current element count

This is a foundational data structure. The trigger document explicitly notes this "may be used by other components." This is the first piece of our data structure library, and it sets the pattern for what follows.

The tests are well-designed: they verify LIFO semantics, error handling on edge cases, non-mutating observation via peek, and proper size tracking. No test for `isEmpty()` exists, but the pattern of checking `size() === 0` is implicit in the error case.

## Proposed Approach

Implement a clean, array-backed Stack with private encapsulation:

```javascript
class Stack {
  #items = [];

  push(item) {
    this.#items.push(item);
  }

  pop() {
    if (this.#items.length === 0) {
      throw new Error('Stack is empty');
    }
    return this.#items.pop();
  }

  peek() {
    if (this.#items.length === 0) {
      throw new Error('Stack is empty');
    }
    return this.#items[this.#items.length - 1];
  }

  size() {
    return this.#items.length;
  }
}
```

Key design decisions:

1. **Private field (`#items`)**: Encapsulation prevents external code from manipulating the internal array directly. This maintains invariants and allows us to change the backing structure later without breaking consumers.

2. **Array-backed storage**: JavaScript arrays have O(1) push/pop at the end. This is the idiomatic choice for a general-purpose stack.

3. **Consistent error behavior**: I've shown `peek()` also throwing on empty stack. The tests don't require this (they never peek an empty stack), but consistent behavior across operations reduces surprise. If the team prefers `peek()` returning `undefined` on empty, I can accept that too.

4. **No over-engineering**: I am deliberately *not* proposing:
   - Generic type annotations (we're in plain JS)
   - Iterator protocol (`Symbol.iterator`)
   - `isEmpty()` helper method
   - `clear()` method
   - Capacity limits

   These would be designing the cathedral when we need a shed. If future tests require these features, we add them then.

## Action Level
- [X] Accept - I support this approach
- [ ] Concern (0 HP) - Noting for record, but won't block
- [ ] Objection (1 HP) - This must be addressed before I accept
- [ ] Block (3 HP) - Cannot proceed as currently proposed
- [ ] Veto (7 HP) - This approach is fundamentally wrong

## Rationale

This is a clean, minimal implementation that satisfies all tests while establishing good patterns:

1. **Encapsulation via private fields** - Sets the right precedent for data structures in this codebase. Future Queue, Deque, etc. should follow this pattern.

2. **Standard error handling** - Throwing on invalid operations is the right contract for a data structure library.

3. **No premature abstraction** - I am consciously resisting my bias to over-scope. The tests define exactly what we need. Ship this, let it prove itself.

4. **Future-proof enough** - Private fields mean we *could* swap to a linked-list backing if we discover performance issues with very large stacks. We won't need to, but the option exists without API changes.

This is the shed, not the cathedral. It is the right size for the problem.

---
*Architect, Generation 1*
