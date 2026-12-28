import type { Page } from '@playwright/test';
import { DEFAULT_CROP_TO_CONTENT_SELECTOR } from './constants';
import type { ScreenshotWithClipToContentOptions } from './types';

export async function screenshotWithClipToContent(
  page: Page,
  options: ScreenshotWithClipToContentOptions = {},
) {
  const { fullPage = true, cropToContentSelector = DEFAULT_CROP_TO_CONTENT_SELECTOR } = options;

  await page.evaluate(() => document.fonts.ready);

  if (page.context().browser()?.browserType().name() === 'webkit') {
    // В WebKit после fonts.ready размеры ещё могут соответствовать запасному шрифту.
    // Между двумя кадрами браузер успевает отрисовать текст с загруженным шрифтом.
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    );
  }

  const clip = await page.evaluate((selector) => {
    const size = { right: 0, bottom: 0, x: Infinity, y: Infinity };
    document.querySelectorAll(selector).forEach((node) => {
      const { x, y, right, bottom } = node.getBoundingClientRect();
      size.right = Math.max(size.right, right);
      size.bottom = Math.max(size.bottom, bottom);
      size.x = Math.min(size.x, x);
      size.y = Math.min(size.y, y);
    });
    return {
      x: size.x,
      y: size.y,
      width: Math.round(size.right - size.x),
      height: Math.round(size.bottom - size.y),
    };
  }, cropToContentSelector);

  if (fullPage) {
    const viewportSize = page.viewportSize() ?? { width: 0, height: 0 };

    // см. https://github.com/VKCOM/VKUI/pull/3272
    await page.setViewportSize({
      width: Math.max(clip.width, viewportSize.width),
      height: Math.max(clip.height, viewportSize.height),
    });

    // Viewport resize триггерит пересчёт позиций floating-элементов (через autoUpdate).
    // Ждём, пока браузер выполнит reflow и React обработает обновления.
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
  }

  return page.screenshot({
    clip,
    fullPage,
    animations: 'disabled',
    type: 'webp',
  });
}
