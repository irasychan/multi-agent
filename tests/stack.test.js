// Stack data structure tests

const { Stack } = require('../src/stack');

describe('Stack', () => {
  test('push and pop maintain LIFO order', () => {
    const stack = new Stack();
    stack.push(1);
    stack.push(2);
    stack.push(3);

    expect(stack.pop()).toBe(3);
    expect(stack.pop()).toBe(2);
    expect(stack.pop()).toBe(1);
  });

  test('pop on empty stack throws error', () => {
    const stack = new Stack();
    expect(() => stack.pop()).toThrow('Stack is empty');
  });

  test('peek returns top without removing', () => {
    const stack = new Stack();
    stack.push('a');
    stack.push('b');

    expect(stack.peek()).toBe('b');
    expect(stack.peek()).toBe('b'); // still there
    expect(stack.pop()).toBe('b');
  });

  test('size tracks element count', () => {
    const stack = new Stack();
    expect(stack.size()).toBe(0);

    stack.push(1);
    expect(stack.size()).toBe(1);

    stack.push(2);
    expect(stack.size()).toBe(2);

    stack.pop();
    expect(stack.size()).toBe(1);
  });
});
