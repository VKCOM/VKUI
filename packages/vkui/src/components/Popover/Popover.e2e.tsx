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
