import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { generatePreviews } from './generate-previews.ts';
import { generate } from './index.ts';
import { watchPreviews } from './watch-previews.ts';

const controller = new AbortController();
const update = () => generatePreviews({ dev: true });
await watchPreviews(
  fileURLToPath(new URL('../content/', import.meta.url)),
  () => generate(update),
  update,
  controller.signal,
);

const next = fork(fileURLToPath(import.meta.resolve('next/dist/bin/next')), [
  'dev',
  ...process.argv.slice(2),
]);

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => next.kill(signal));
}
next.on('exit', (code) => {
  controller.abort();
  process.exitCode = code ?? 1;
});
