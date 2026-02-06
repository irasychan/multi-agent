import React, { useMemo, useRef, useState } from 'react';

import { createGame } from './engine.js';

function createValidateMove() {
  return async function validateMove(move) {
    const trimmed = String(move).trim();

    if (trimmed.length === 0) {
      return false;
    }

    // Simulate a flaky "server" validator.
    if (Math.random() < 0.35) {
      throw new Error('Transient validation failure');
    }

    return true;
  };
}

function getSnapshot(game) {
  return {
    size: game.size(),
    top: game.size() > 0 ? game.peek() : null,
    history: game.history(),
  };
}

export function App() {
  const gameRef = useRef(null);
  if (!gameRef.current) {
    gameRef.current = createGame({
      validateMove: createValidateMove(),
      retryOptions: {
        maxAttempts: 4,
        baseDelay: 150,
        maxDelay: 800,
      },
    });
  }

  const game = gameRef.current;

  const [move, setMove] = useState('');
  const [status, setStatus] = useState({ state: 'idle', message: '' });
  const [snapshot, setSnapshot] = useState(() => getSnapshot(game));

  const canUndo = snapshot.size > 0;

  const title = useMemo(() => {
    return 'Stack + Retry Game';
  }, []);

  async function onPlay() {
    setStatus({ state: 'working', message: 'Validating move (may retry)...' });

    try {
      await game.play(move);
      setSnapshot(getSnapshot(game));
      setMove('');
      setStatus({ state: 'ok', message: 'Move accepted.' });
    } catch (error) {
      setSnapshot(getSnapshot(game));
      setStatus({
        state: 'error',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }

  function onUndo() {
    try {
      game.undo();
      setSnapshot(getSnapshot(game));
      setStatus({ state: 'ok', message: 'Undid last move.' });
    } catch (error) {
      setStatus({
        state: 'error',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }

  async function onLoadSnapshot() {
    setStatus({ state: 'working', message: 'Loading consensus snapshot...' });

    try {
      const res = await fetch('/consensus-snapshot.json', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error(`Snapshot HTTP ${res.status}`);
      }
      const data = await res.json();
      const roundCount = Array.isArray(data?.rounds) ? data.rounds.length : 0;
      setStatus({ state: 'ok', message: `Loaded snapshot (${roundCount} rounds).` });
    } catch (error) {
      setStatus({
        state: 'error',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1>{title}</h1>
          <p className="sub">
            A tiny game engine that uses <code>Stack</code> for undo history and <code>retry</code>
            for flaky async validation.
          </p>
        </div>
        <button className="secondary" type="button" onClick={onLoadSnapshot}>
          Load Consensus Snapshot
        </button>
      </header>

      <main className="grid">
        <section className="card">
          <h2>Play</h2>
          <label className="label">
            Move
            <input
              value={move}
              onChange={(e) => setMove(e.target.value)}
              placeholder="Type anything (empty is invalid)"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  onPlay();
                }
              }}
            />
          </label>

          <div className="row">
            <button type="button" onClick={onPlay} disabled={status.state === 'working'}>
              Play
            </button>
            <button
              className="secondary"
              type="button"
              onClick={onUndo}
              disabled={!canUndo || status.state === 'working'}
            >
              Undo
            </button>
          </div>

          <div className={`status status--${status.state}`} role="status">
            {status.message || 'Ready.'}
          </div>
        </section>

        <section className="card">
          <h2>State</h2>
          <div className="kv">
            <div className="k">Stack size</div>
            <div className="v">{snapshot.size}</div>
            <div className="k">Top</div>
            <div className="v">{snapshot.top ?? '—'}</div>
          </div>

          <h3>History (bottom → top)</h3>
          {snapshot.history.length === 0 ? (
            <p className="muted">No moves yet.</p>
          ) : (
            <ol className="history">
              {snapshot.history.map((m, i) => (
                <li key={`${i}-${m}`}>{String(m)}</li>
              ))}
            </ol>
          )}
        </section>
      </main>
    </div>
  );
}
