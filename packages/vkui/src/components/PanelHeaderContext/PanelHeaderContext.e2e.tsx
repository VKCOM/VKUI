import { expect, test } from '@vkui-e2e/test';
import { ViewWidth } from '../../lib/adaptivity';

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

test('does not add scrollable overflow in a scroll container', async ({ mount, page }) => {
  await mount('PanelHeaderContextInScrollContainer');
  const container = page.getByTestId('scroll-container');
  const header = page.getByTestId('scroll-container-header');
  const menu = page.getByTestId('scroll-container-menu');
  await expect(menu).toBeVisible();
  await expect
    .poll(async () => {
      const headerBox = (await header.boundingBox())!;
      const menuBox = (await menu.boundingBox())!;
      return Math.abs(menuBox.y - headerBox.y - headerBox.height);
    })
    .toBeLessThanOrEqual(1);
  expect(
    await container.evaluate((element) => ({
      horizontal: element.scrollWidth - element.clientWidth,
      vertical: element.scrollHeight - element.clientHeight,
    })),
  ).toEqual({ horizontal: 0, vertical: 0 });
});

test('keeps the desktop menu visible when the non-fixed header scrolls away', async ({
  mount,
  page,
}) => {
  await mount('PanelHeaderContextOnDesktop');
  const menuItem = page.getByText('Menu item');
  await expect(menuItem).toBeInViewport();
  await page.evaluate(() => window.scrollTo(0, 200));
  await expect(page.getByText('Header', { exact: true })).not.toBeInViewport();
  await expect(menuItem).toBeInViewport();
});

test('preserves native navigation on links outside Tabbar', async ({ mount, page }) => {
  await mount('PanelHeaderContextOnDesktop');
  await page.evaluate(() =>
    document.documentElement.setAttribute('data-playwright-enable-motion', ''),
  );
  await expect(page.getByText('Menu item')).toBeVisible();
  await page.getByRole('link', { name: 'Outside link' }).click();
  await expect(page).toHaveURL(/#outside-destination$/);
  await expect(page.getByText('Menu item')).toBeHidden();
});

test('dims Tabbar at ViewWidth.SMALL_TABLET', async ({ mount, page }) => {
  await mount('PanelHeaderContextInEpic', { viewWidth: ViewWidth.SMALL_TABLET });
  const tab = page.getByRole('link', { name: 'Other section' });
  await expect(tab).toBeVisible();
  const box = (await tab.boundingBox())!;
  await expect
    .poll(() =>
      page.evaluate(
        ({ x, y }) => getComputedStyle(document.elementFromPoint(x, y)!).backgroundColor,
        { x: box.x + box.width / 2, y: box.y + box.height / 2 },
      ),
    )
    .toBe('rgba(0, 0, 0, 0.4)');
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
