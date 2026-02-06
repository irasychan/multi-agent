# Agent Notes (multi-agent)

This repo is a small Node/JS codebase with:
- Source: `src/` (CommonJS modules)
- Tests: `tests/` (Jest)
- Tooling present but incomplete: Vite + React deps exist, but there is no app scaffold in this repo root.

Repo layout:
- `src/` (CommonJS library), `tests/` (Jest), `.consensus/` (process artifacts; treat as data).
- Node.js: assume Node 18+ (Jest 30 and Vite 5 typically require modern Node).

Cursor/Copilot rules:
- No `.cursor/rules/`, `.cursorrules`, or `.github/copilot-instructions.md` found in this repository.

---

## Commands

Package manager:
- Uses npm (`package-lock.json` exists). Prefer `npm ci` in CI/clean installs.

Install:
- `npm ci`
- `npm install`

Build/dev (Vite):
- `npm run dev`
- `npm run build`
- `npm run preview`

Snapshot generation:
- `npm run snapshot`

Engine bundling (browser):
- `npm run engine:bundle`

Notes:
- Vite project root is `web/` (see `vite.config.js`).
- Snapshot script writes a redacted file to `web/public/consensus-snapshot.json`.

Tests (Jest):
- Run all tests: `npm test` (alias: `npm run test`)
- Run a single test file: `npx jest tests/retry.test.js`
- Run a single test by name (pattern match): `npx jest -t "waits between retries"`
- Single test in a file: `npx jest tests/retry.test.js -t "respects maxDelay cap"`
- Run tests matching a path substring: `npx jest --testPathPatterns retry`
- List discovered tests (helpful when filters surprise you): `npx jest --listTests`
- Coverage (slower): `npx jest --coverage`
- Watch mode: `npx jest --watch`
- Debug flaky async: `npx jest --runInBand --detectOpenHandles`
- Extra debug knobs:
  - Bail on first failure: `npx jest --bail`
  - Repeat a test to reproduce flakes: `npx jest -t "name" --repeatEach 20`
  - Clear Jest cache (rare): `npx jest --clearCache`

Lint/format:
- No linter/formatter is configured (no `lint`/`format` scripts; no ESLint/Prettier deps).
- Keep formatting consistent with existing files; if you introduce lint tooling, do it intentionally and update `package.json` scripts.

---

## Code Style Guidelines

### Language + Modules
- Prefer plain JavaScript.
- `src/` uses CommonJS: `const x = require('...')` + `module.exports = { ... }`.
- Do not mix `import`/`export` into existing CommonJS files unless you are migrating the whole module and updating tests.
- Config files may be ESM (e.g. `vite.config.js` uses `import`). Follow the existing file's module style.

### Formatting
- Indentation: 2 spaces.
- Semicolons: yes.
- Quotes: single quotes for strings.
- Trailing commas: use in multiline objects/arrays.
- Keep lines readable; prefer wrapping chained calls onto new lines (see `tests/retry.test.js`).

### Imports / Requires
- Order requires/imports top-of-file:
  1) Node built-ins
  2) External deps
  3) Local files (`../src/...`)
- Separate groups with a blank line.
- One import/require per line (unless destructuring from the same module).
- Use named destructuring when importing module members:
  - Good: `const { retry } = require('../src/retry');`
  - Avoid: `const retry = require('../src/retry');` (unless the module exports a function directly)

### Naming
- Files: lowercase, short, descriptive (`retry.js`, `stack.js`).
- Variables/functions: `camelCase`.
- Classes/constructors: `PascalCase`.
- Constants: `UPPER_SNAKE_CASE`.
- Booleans: prefix with `is/has/can/should` when it improves clarity.

### Types (no TypeScript here)
- Use runtime checks for public APIs when input shape matters.
- Prefer small, explicit option objects with defaults (pattern: `options = {}` + destructuring defaults).
- Add JSDoc for exported functions when parameters are non-obvious, e.g.

```js
/**
 * @param {() => Promise<any>} fn
 * @param {{ maxAttempts?: number, baseDelay?: number, maxDelay?: number }} [options]
 */
async function retry(fn, options = {}) {}
```

### Error Handling
- Throw `Error` with stable, user-facing messages (see `src/stack.js`).
- Catch only when you can:
  - add context,
  - implement retry/backoff,
  - translate errors into a more useful domain error.
- Do not swallow errors. If rethrowing with more context, preserve the original error when possible:

```js
throw new Error('Retry failed after 3 attempts', { cause: lastError });
```

### Async / Promises
- Prefer `async`/`await`.
- Always `await` promises you create (no floating promises).
- In tests, assert async failures with `await expect(p).rejects...`.

### Tests (Jest)
- Test file naming: `*.test.js` in `tests/`.
- Structure: `describe('Thing', () => { test('does X', () => { ... }) })`.
- Test runtime: default Jest environment is Node (no JSDOM setup in this repo).
- Prefer `jest.fn()`/spies over hand-rolled counters.
- Prefer deterministic tests:
  - For time-based logic, consider `jest.useFakeTimers()` and advancing timers instead of relying on real time.
  - Avoid wide timing windows unless necessary.

### Public API / Exports
- Export a single object from each module (`module.exports = { retry };`).
- Keep exported surface small; avoid exporting internals.

### Repo-Specific Conventions
- Several `src/` files start with a short header comment like `// ... - Consensus reached Round 00X`.
  - Preserve these headers when editing those modules.
  - If you add a new module created via the consensus flow, include a similar one-line header.
- The `.consensus/` directory is process data; avoid editing it unless the change is part of the requested work.

---

## Quick Pointers for Agentic Changes

- Prefer minimal, surgical edits; keep behavior changes covered by tests.
- When changing core behavior in `src/`, add/adjust tests in `tests/` first.
- If you add new npm scripts (lint/format/build), document them in this file.
