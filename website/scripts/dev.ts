import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { watch } from 'node:fs';
import { constants } from 'node:os';
import { fileURLToPath } from 'node:url';
import { generatePreviews } from './generate-previews.ts';
import { generateWebsite } from './index.ts';

let regeneration: ReturnType<typeof setTimeout> | undefined;
let generation = generateWebsite();
const watcher = watch(
  new URL('../content/', import.meta.url),
  { recursive: true },
  (event, file) => {
    // A directory rename can add or remove multiple MDX files at once.
    if (event === 'change' && file && !file.endsWith('.mdx')) {
      return;
    }

    clearTimeout(regeneration);
    regeneration = setTimeout(() => {
      generation = generation.then(generatePreviews).catch((error) => {
        process.stderr.write(`Could not regenerate previews: ${String(error)}\n`);
      });
    }, 100);
  },
);
const watchFailure = once(watcher, 'error').then(([error]) => {
  throw error;
});

try {
  await Promise.race([generation, watchFailure]);

  const nextCli = fileURLToPath(import.meta.resolve('next/dist/bin/next'));
  const next = spawn(process.execPath, [nextCli, 'dev', ...process.argv.slice(2)], {
    stdio: 'inherit',
  });
  const stop = (signal: NodeJS.Signals) => next.kill(signal);
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);

  try {
    await Promise.race([once(next, 'exit'), watchFailure]);
    const signal = next.signalCode;
    process.exitCode = signal ? 128 + constants.signals[signal] : (next.exitCode ?? 1);
  } finally {
    process.off('SIGINT', stop);
    process.off('SIGTERM', stop);
    if (next.exitCode === null && next.signalCode === null) {
      next.kill();
    }
  }
} finally {
  watcher.close();
  clearTimeout(regeneration);
}
