import { watch } from 'node:fs';

export async function watchPreviews(
  directory: string,
  initialize: () => Promise<void>,
  update: () => Promise<void>,
  signal: AbortSignal,
) {
  let dirty = false;
  let busy = true;
  let timer: NodeJS.Timeout | undefined;

  // За время записи Showcase могут измениться другие примеры.
  async function refresh() {
    busy = true;
    while (dirty && !signal.aborted) {
      dirty = false;
      try {
        await update();
      } catch (error) {
        process.emitWarning(error instanceof Error ? error : String(error));
      }
    }
    busy = false;
  }

  watch(directory, { recursive: true, signal }, (event, file) => {
    if (event === 'change' && file && !file.endsWith('.mdx')) {
      return;
    }
    dirty = true;
    if (busy) {
      return;
    }
    clearTimeout(timer);
    timer = setTimeout(() => void refresh(), 100);
  });
  signal.addEventListener('abort', () => clearTimeout(timer), { once: true });

  await initialize();
  await refresh();
}
