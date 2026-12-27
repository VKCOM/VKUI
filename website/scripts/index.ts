import { fileURLToPath } from 'node:url';
import { Worker } from 'node:worker_threads';
import { runIfMain } from './common/runIfMain.ts';

/**
 * Запускает генератор в отдельном worker thread — реальная параллельность
 * без порождения новых процессов Node.js (cold-start одного процесса).
 * Вывод воркера (stdout/stderr) пробрасывается в родительский процесс.
 */
function runWorker(scriptUrl: URL): Promise<void> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(fileURLToPath(scriptUrl));
    worker.on('error', reject);
    worker.on('messageerror', reject);
    worker.on('exit', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`${fileURLToPath(scriptUrl)} exited with code ${code}`));
      }
    });
  });
}

// copy-mdx-to-public зависит от generate-props (читает .docgen/docgen.json),
// поэтому запускаем их последовательно в одной цепочке.
// generate-llms-txt, generate-previews и generate-agent-skills запускаются параллельно с этой цепочкой.
export async function generate(
  previews = () => runWorker(new URL('./generate-previews.ts', import.meta.url)),
) {
  const propsChain = runWorker(new URL('./generate-props/generate-props.ts', import.meta.url)).then(
    () => runWorker(new URL('./copy-mdx-to-public.ts', import.meta.url)),
  );

  await Promise.all([
    propsChain,
    runWorker(new URL('./generate-llms-txt.ts', import.meta.url)),
    previews(),
    runWorker(new URL('./generate-agent-skills.ts', import.meta.url)),
  ]);
}

await runIfMain(import.meta.url, generate);
