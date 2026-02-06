var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};

// src/stack.js
var require_stack = __commonJS({
  "src/stack.js"(exports, module) {
    var Stack = class {
      #items = [];
      push(item) {
        this.#items.push(item);
      }
      pop() {
        if (this.#items.length === 0) {
          throw new Error("Stack is empty");
        }
        return this.#items.pop();
      }
      peek() {
        if (this.#items.length === 0) {
          throw new Error("Stack is empty");
        }
        return this.#items[this.#items.length - 1];
      }
      size() {
        return this.#items.length;
      }
    };
    module.exports = { Stack };
  }
});

// src/retry.js
var require_retry = __commonJS({
  "src/retry.js"(exports, module) {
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
            await new Promise((resolve) => setTimeout(resolve, delay));
          }
        }
      }
      throw lastError;
    }
    module.exports = { retry };
  }
});

// src/game.js
var require_game = __commonJS({
  "src/game.js"(exports, module) {
    var { Stack } = require_stack();
    var { retry } = require_retry();
    function createGame(options = {}) {
      const { validateMove, retryOptions } = options;
      if (typeof validateMove !== "function") {
        throw new TypeError("createGame requires validateMove function");
      }
      const stack = new Stack();
      const acceptedMoves = [];
      async function play(move) {
        const ok = await retry(() => validateMove(move), retryOptions);
        if (ok !== true) {
          throw new Error("Invalid move");
        }
        stack.push(move);
        acceptedMoves.push(move);
        return move;
      }
      function undo() {
        const popped = stack.pop();
        const last = acceptedMoves.pop();
        if (popped !== last) {
          throw new Error("History invariant violated");
        }
        return popped;
      }
      function peek() {
        return stack.peek();
      }
      function size() {
        return stack.size();
      }
      function history() {
        return acceptedMoves.slice();
      }
      return {
        play,
        undo,
        peek,
        size,
        history
      };
    }
    module.exports = { createGame };
  }
});
export default require_game();
//# sourceMappingURL=engine.bundle.js.map
