const fs = require('node:fs/promises');
const path = require('node:path');

function redactHistory(history) {
  const rounds = Array.isArray(history?.rounds) ? history.rounds : [];

  return rounds.map(r => ({
    round: r.round,
    trigger: r.trigger,
    outcome: r.outcome,
    positions: r.positions,
    decision: r.decision,
    timestamp: r.timestamp,
  }));
}

async function main() {
  const repoRoot = path.join(__dirname, '..');
  const historyPath = path.join(repoRoot, '.consensus', 'system', 'history.json');
  const outDir = path.join(repoRoot, 'web', 'public');
  const outPath = path.join(outDir, 'consensus-snapshot.json');

  let history;
  try {
    history = JSON.parse(await fs.readFile(historyPath, 'utf8'));
  } catch {
    history = { rounds: [] };
  }

  const snapshot = {
    generatedAt: new Date().toISOString(),
    rounds: redactHistory(history),
  };

  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(outPath, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
