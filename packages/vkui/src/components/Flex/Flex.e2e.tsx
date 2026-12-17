import { expect, test } from '@vkui-e2e/test';
test.describe('Flex', () => {
  test.use({
    onlyForColorSchemes: ['light'],
  });
  test('keeps system padding on physical axes in vertical writing mode', async ({
    mount,
    page,
  }) => {
    await mount('FlexSystemPaddingPlayground');
    await expect(page.getByTestId('flex')).toHaveCSS('padding', '8px 16px');
  });

  test('Rendering', async ({
    mount,
    expectScreenshotClippedToContent,
    componentPlaygroundProps,
  }) => {
    await mount('FlexPlayground', componentPlaygroundProps);
    await expectScreenshotClippedToContent();
  });
});
