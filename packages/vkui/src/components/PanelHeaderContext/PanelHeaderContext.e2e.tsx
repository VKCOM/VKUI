import { expect, test } from '@vkui-e2e/test';
test.use({
  contextOptions: {
    reducedMotion: 'reduce',
  },
});

test('PanelHeaderContext', async ({
  mount,
  expectScreenshotClippedToContent,
  componentPlaygroundProps,
}) => {
  await mount('PanelHeaderContextPlayground', componentPlaygroundProps);
  await expectScreenshotClippedToContent();
});

test('does not cause horizontal scrolling in a scroll container', async ({ mount, page }) => {
  await mount('PanelHeaderContextInScrollContainer');
  const container = page.getByTestId('scroll-container');
  await expect(container.getByText('Menu item')).toBeVisible();
  await expect
    .poll(() => container.evaluate((element) => element.scrollWidth - element.clientWidth))
    .toBe(0);
});

test.describe('PanelHeaderContext in Epic', () => {
  test.beforeEach(async ({ mount, page }) => {
    await mount('PanelHeaderContextInEpic');
    await page.evaluate(() =>
      document.documentElement.setAttribute('data-playwright-enable-motion', ''),
    );
  });

  test('keeps menu content inside the horizontal safe area', async ({ page }) => {
    const menu = page.getByTestId('panel-header-context');
    const item = page.getByTestId('menu-item');
    await expect(item).toBeVisible();
    const menuBox = (await menu.boundingBox())!;
    const itemBox = (await item.boundingBox())!;

    expect(itemBox.x - menuBox.x).toBeCloseTo(32);
    expect(menuBox.x + menuBox.width - itemBox.x - itemBox.width).toBeCloseTo(16);
  });

  test('dims Tabbar and intercepts pointer input while open', async ({ page }) => {
    const tab = page.getByRole('link', { name: 'Other section' });
    await expect(tab).toBeVisible();
    const box = (await tab.boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    const backdrop = await page.evaluate(
      ({ x, y }) => {
        const element = document.elementFromPoint(x, y);
        if (!element) {
          return null;
        }
        const { left, right, top, bottom } = element.getBoundingClientRect();
        return { left, right, top, bottom, color: getComputedStyle(element).backgroundColor };
      },
      { x, y },
    );
    const tabbarBox = (await page.getByTestId('tabbar').boundingBox())!;
    expect(backdrop?.color).toBe('rgba(0, 0, 0, 0.4)');
    expect(backdrop?.left).toBeCloseTo(tabbarBox.x);
    expect(backdrop?.right).toBeCloseTo(tabbarBox.x + tabbarBox.width);
    expect(backdrop?.top).toBeCloseTo(tabbarBox.y);
    expect(backdrop?.bottom).toBeCloseTo(tabbarBox.y + tabbarBox.height);

    await page.mouse.click(x, y);
    await expect(page.getByTestId('menu-item')).toBeHidden();
    await expect(page).not.toHaveURL(/#other-section$/);

    await tab.click();
    await expect(page).toHaveURL(/#other-section$/);
  });

  test('cancels navigation when a Tabbar link is activated by keyboard', async ({ page }) => {
    await page.getByRole('link', { name: 'Other section' }).press('Enter');
    await expect(page.getByTestId('menu-item')).toBeHidden();
    await expect(page).not.toHaveURL(/#other-section$/);
  });
});
