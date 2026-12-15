import { expect, test } from '@vkui-e2e/test';

test('modal Popover keeps nested content above the backdrop and locks scroll', async ({
  mount,
  page,
}) => {
  await mount('PopoverModalPlayground');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Open parent' }).click();
  await expect(page.locator('html')).toHaveCSS('position', 'fixed');
  await page.getByRole('button', { name: 'Open nested' }).click();
  await expect(page.getByRole('button', { name: 'Nested content' })).toBeVisible();
  await page.getByRole('button', { name: 'Nested content' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Nested content' })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Open nested' })).toBeVisible();
  await expect(page.locator('html')).toHaveCSS('position', 'fixed');
  await page.getByRole('button', { name: 'Open nested' }).click();
  await expect(page.getByRole('button', { name: 'Nested content' })).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(page.getByRole('button', { name: 'Nested content' })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Open nested' })).toBeVisible();
  await expect(page.locator('html')).toHaveCSS('position', 'fixed');
  await page.mouse.click(5, 5);
  await expect(page.getByRole('button', { name: 'Open nested' })).toBeHidden();
  await expect(page.locator('html')).not.toHaveCSS('position', 'fixed');
});

test('nested non-modal popovers close one at a time on outside click', async ({ mount, page }) => {
  await mount('PopoverNestedReviewPlayground');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Open nested' }).click();
  await expect(page.getByRole('button', { name: 'Hide parent' })).toBeVisible();
  await page.getByRole('button', { name: 'Nested content' }).click();
  await expect(page.getByRole('button', { name: 'Open nested' })).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(page.getByRole('button', { name: 'Hide parent' })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Open nested' })).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(page.getByRole('button', { name: 'Open nested' })).toBeHidden();
});

for (const [childZIndex, expected] of [
  [500, '1001'],
  [2000, '2000'],
] as const) {
  test(`nested modal respects parent and child zIndex (${childZIndex})`, async ({
    mount,
    page,
  }) => {
    await mount('PopoverNestedReviewPlayground', { modal: true, childZIndex });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.getByRole('button', { name: 'Open nested' }).click();
    const nested = page.getByRole('button', { name: 'Nested content' });
    await expect(nested).toBeVisible();
    await expect(nested.locator('..').locator('..')).toHaveCSS('z-index', expected);
    await nested.click();
  });
}

test('nested modal follows custom parent zIndex and hides with kept parent', async ({
  mount,
  page,
}) => {
  await mount('PopoverNestedReviewPlayground', { modal: true });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Open nested' }).click();
  await expect(page.getByRole('button', { name: 'Hide parent' })).toBeVisible();
  await page.getByRole('button', { name: 'Hide parent' }).click();
  await expect(page.getByRole('button', { name: 'Hide parent' })).toBeHidden();
  await expect(page.locator('html')).not.toHaveCSS('position', 'fixed');
  await page.getByRole('button', { name: 'Open parent' }).click();
  await expect(page.getByRole('button', { name: 'Hide parent' })).toBeVisible();
  await expect(page.locator('html')).toHaveCSS('position', 'fixed');
});
