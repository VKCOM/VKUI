// @vitest-environment node

import { expect, it, vi } from 'vitest';
import { watchPreviews } from './watch-previews';

let change: (event: string, file: string) => void;
vi.mock('node:fs', () => ({
  watch: (_dir: string, _options: unknown, listener: typeof change) => {
    change = listener;
  },
}));

it('replays edits made during startup before starting Next', async () => {
  const update = vi.fn(() => Promise.resolve());
  const initialize = async () => {
    change('rename', 'new.mdx');
    change('change', 'new.mdx');
    expect(update).not.toHaveBeenCalled();
  };
  await watchPreviews('content', initialize, update, new AbortController().signal);
  expect(update).toHaveBeenCalledOnce();
});

it('keeps edits made during a failed update and stops on abort', async () => {
  vi.useFakeTimers();
  const warning = vi.spyOn(process, 'emitWarning').mockImplementation(() => undefined);
  const controller = new AbortController();
  try {
    const error = new Error('Invalid MDX');
    const update = vi
      .fn(() => Promise.resolve())
      .mockImplementationOnce(async () => {
        change('rename', 'deleted.mdx');
        throw error;
      });
    await watchPreviews('content', () => Promise.resolve(), update, controller.signal);
    change('change', 'example.mdx');
    await vi.runAllTimersAsync();
    expect(warning).toHaveBeenCalledWith(error);
    expect(update).toHaveBeenCalledTimes(2);
    change('change', 'example.mdx');
    controller.abort();
    await vi.runAllTimersAsync();
    expect(update).toHaveBeenCalledTimes(2);
  } finally {
    warning.mockRestore();
    vi.useRealTimers();
  }
});
