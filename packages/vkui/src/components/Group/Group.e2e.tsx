import { expect, test } from '@vkui-e2e/test';

test('Group blockSize includes padding', async ({ mount, page }) => {
  await mount('GroupBlockSizePlayground');
  const parent = page.getByTestId('parent');
  const group = page.getByTestId('group');

  expect((await group.boundingBox())!.height).toBe((await parent.boundingBox())!.height);
});

test('Group', async ({ mount, expectScreenshotClippedToContent, componentPlaygroundProps }) => {
  await mount('GroupPlayground', componentPlaygroundProps);
  await expectScreenshotClippedToContent();
});

test('Group.ExpandedContent', async ({
  mount,
  expectScreenshotClippedToContent,
  componentPlaygroundProps,
}) => {
  await mount('GroupWithExpandedContentPlayground', componentPlaygroundProps);
  await expectScreenshotClippedToContent();
});
