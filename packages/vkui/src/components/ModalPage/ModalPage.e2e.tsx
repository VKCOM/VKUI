import { expect, test } from '@vkui-e2e/test';

test.use({ onlyForPlatforms: ['android', 'ios'], onlyForColorSchemes: ['light'] });

test('does not repeatedly restore an unreachable document scroll position', async ({
  mount,
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await mount('ModalPageKeyboardScrollPlayground');
  await page.getByRole('button', { name: 'Open ModalPage' }).click();
  await page.getByRole('textbox', { name: 'Comment' }).focus();

  await page.evaluate(() => {
    document.documentElement.style.minHeight = '1600px';
    document.body.style.minHeight = '1600px';
    window.scrollTo(0, 434);
  });
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(434);

  // A viewport resize models the keyboard opening; the system keyboard is not available in Playwright.
  await page.setViewportSize({ width: 390, height: 700 });
  await page.waitForFunction(
    () =>
      document
        .querySelector<HTMLElement>('[role="document"]')
        ?.style.getPropertyValue('--vkui_internal_ModalPageDocument--safeAreaInsetBottom') ===
      '0px',
  );
  await page.waitForTimeout(200);

  await page.evaluate(() => {
    const originalScrollTo = window.scrollTo;
    document.documentElement.dataset.scrollCalls = '[]';
    window.scrollTo = function (x: number, y: number) {
      const calls = JSON.parse(document.documentElement.dataset.scrollCalls || '[]');
      calls.push([x, y]);
      document.documentElement.dataset.scrollCalls = JSON.stringify(calls);
      originalScrollTo.call(window, x, y);
    } as typeof window.scrollTo;
    document.documentElement.style.minHeight = '1113px';
    document.body.style.minHeight = '1113px';
  });
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(413);
  await page.waitForTimeout(250);

  // iOS can emit further scroll events after an attempt to scroll beyond the document's end.
  for (let i = 0; i < 4; i++) {
    await page.evaluate(() => window.dispatchEvent(new Event('scroll')));
    await page.waitForTimeout(125);
  }

  expect(
    await page.evaluate(() => JSON.parse(document.documentElement.dataset.scrollCalls || '[]')),
  ).toEqual([[0, 434]]);
  expect(await page.evaluate(() => window.scrollY)).toBe(413);
});
