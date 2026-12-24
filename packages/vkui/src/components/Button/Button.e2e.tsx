import { expect, test } from '@vkui-e2e/test';
import { ViewWidth } from '../../lib/adaptivity';
test('Button', async ({ mount, expectScreenshotClippedToContent, componentPlaygroundProps }) => {
  await mount('ButtonPlayground', componentPlaygroundProps);
  await expectScreenshotClippedToContent();
});

test('Button uses the spinner when the loading effect is disabled', async ({
  mount,
  page,
  componentPlaygroundProps,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await mount('ButtonLoadingPlayground', componentPlaygroundProps);

  const animatedLabel = page.getByText('Animated', { exact: true });
  const animatedButton = page.getByRole('button').filter({ has: animatedLabel });
  const spinner = animatedButton.locator('[role="status"]');

  await expect(animatedLabel).toBeVisible();
  await expect(animatedLabel.locator('..')).toHaveCSS('filter', 'blur(2.6px)');
  await expect(spinner).toBeHidden();

  for (const label of ['Static', 'Link']) {
    const content = page.getByText(label, { exact: true });
    const button = page.getByRole('button').filter({ has: content });
    await expect(content).toBeHidden();
    await expect(button.locator('[role="status"]')).toBeVisible();
  }

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(animatedLabel).toBeHidden();
  await expect(spinner).toBeVisible();
});

test.describe('Button', () => {
  test('counter', async ({ mount, expectScreenshotClippedToContent, componentPlaygroundProps }) => {
    await mount('ButtonWithCounterPlayground', componentPlaygroundProps);
    await expectScreenshotClippedToContent();
  });
});

test.describe('Button', () => {
  test.use({ onlyForColorSchemes: ['light'] });
  test('paddings', async ({
    mount,
    expectScreenshotClippedToContent,
    componentPlaygroundProps,
  }) => {
    await mount('ButtonWithPaddingsPlayground', componentPlaygroundProps);
    await expectScreenshotClippedToContent();
  });
});

test.describe('Button', () => {
  test.use({
    adaptivityProviderProps: {
      viewWidth: ViewWidth.SMALL_TABLET,
    },
  });
  test('state', async ({ mount, expectScreenshotClippedToContent, componentPlaygroundProps }) => {
    await mount('ButtonWithStatePlayground', componentPlaygroundProps);
    await expectScreenshotClippedToContent();
  });
});
