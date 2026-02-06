// Game engine - Consensus reached Round 003

const { Stack } = require('./stack');
const { retry } = require('./retry');

function createGame(options = {}) {
  const { validateMove, retryOptions } = options;

  if (typeof validateMove !== 'function') {
    throw new TypeError('createGame requires validateMove function');
  }

  const stack = new Stack();
  const acceptedMoves = [];

  async function play(move) {
    const ok = await retry(() => validateMove(move), retryOptions);

    if (ok !== true) {
      throw new Error('Invalid move');
    }

    stack.push(move);
    acceptedMoves.push(move);
    return move;
  }

  function undo() {
    const popped = stack.pop();
    const last = acceptedMoves.pop();

    if (popped !== last) {
      throw new Error('History invariant violated');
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
    history,
  };
}

module.exports = { createGame };
