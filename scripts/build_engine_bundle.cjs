const path = require('node:path');

async function main() {
  // esbuild is an indirect dependency via Vite.
  // We intentionally use it to bundle CommonJS src/ modules for the browser.
  const esbuild = require('esbuild');

  const repoRoot = path.join(__dirname, '..');
  const entry = path.join(repoRoot, 'src', 'game.js');
  const outfile = path.join(repoRoot, 'web', 'src', 'engine.bundle.js');

  await esbuild.build({
    entryPoints: [entry],
    outfile,
    bundle: true,
    format: 'esm',
    platform: 'browser',
    sourcemap: true,
    logLevel: 'silent',
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
