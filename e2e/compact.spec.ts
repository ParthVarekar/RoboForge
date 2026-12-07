import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

test('@e2e compact touch workspace can add a part and open the sketch editor', async ({ page }) => {
  await page.goto('/#app?preset=blank_bench');
  const navigation = page.getByRole('navigation', { name: 'Studio workspace' });
  await navigation.getByRole('button', { name: 'Parts', exact: true }).tap();
  const parts = page.getByRole('complementary', { name: 'Parts library' });
  await parts.getByRole('textbox', { name: 'Search parts' }).fill('10 kOhm Potentiometer');
  await parts.getByRole('button', { name: /10 kOhm Potentiometer/ }).tap();
  await expect(navigation.getByRole('button', { name: 'Bench' })).toHaveAttribute('aria-pressed', 'true');
  await navigation.getByRole('button', { name: 'Code', exact: true }).tap();
  await expect(page.getByRole('textbox', { name: 'Sketch editor', exact: true })).toBeVisible();
  await expect(page.locator('.toolbar .btn-estop')).toBeInViewport();
});

test('@e2e no WebGL offers a fallback with project controls', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function(this: HTMLCanvasElement, id: string, ...args: unknown[]) {
        return id.startsWith('webgl') ? null : Reflect.apply(getContext, this, [id, ...args]);
      },
    });
  });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#app');
  await expect(page.getByRole('region', { name: '3D graphics fallback' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Studio workspace' }).getByRole('button', { name: 'Inspect' }).tap();
  await expect(page.getByText('Wire by pin', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
