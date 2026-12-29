import { expect, test } from '@vkui-e2e/test';
test('SegmentedControl', async ({
  mount,
  expectScreenshotClippedToContent,
  componentPlaygroundProps,
}) => {
  await mount('SegmentedControlPlayground', componentPlaygroundProps);
  await expectScreenshotClippedToContent();
});

test('SegmentedControl respects reduced motion', async ({
  mount,
  page,
  componentPlaygroundProps,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await mount('SegmentedControlPlayground', componentPlaygroundProps);
  await page.evaluate(() =>
    document.documentElement.setAttribute('data-playwright-enable-motion', ''),
  );

  const group = page.getByRole('radiogroup').first();
  const slider = group.locator(':scope > [aria-hidden="true"] > div');
  const selectAndCountAnimations = (name: string) =>
    group.getByRole('radio', { name }).evaluate((input: HTMLInputElement) => {
      input.click();
      return input.closest('[role="radiogroup"]')!.getAnimations({ subtree: true }).length;
    });

  expect(await selectAndCountAnimations('ok')).toBeGreaterThan(0);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect
    .poll(() => group.evaluate((element) => element.getAnimations({ subtree: true }).length))
    .toBe(0);

  const initialTransform = await slider.evaluate((element) => getComputedStyle(element).transform);
  expect(await selectAndCountAnimations('vk')).toBe(0);
  await expect(group.getByRole('radio', { name: 'vk' })).toBeChecked();
  await expect(slider).not.toHaveCSS('transform', initialTransform);
});
