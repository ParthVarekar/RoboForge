# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: compact.spec.ts >> @e2e compact touch workspace can add a part and open the sketch editor
- Location: e2e\compact.spec.ts:5:1

# Error details

```
Test timeout of 90000ms exceeded.
```

```
Error: locator.tap: Test timeout of 90000ms exceeded.
Call log:
  - waiting for getByRole('navigation', { name: 'Studio workspace' }).getByRole('button', { name: 'Parts', exact: true })

```

# Page snapshot

```yaml
- status [ref=e3]: Loading the workspace…
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test';
  2  | 
  3  | test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  4  | 
  5  | test('@e2e compact touch workspace can add a part and open the sketch editor', async ({ page }) => {
  6  |   await page.goto('/#app?preset=blank_bench');
  7  |   const navigation = page.getByRole('navigation', { name: 'Studio workspace' });
> 8  |   await navigation.getByRole('button', { name: 'Parts', exact: true }).tap();
     |                                                                        ^ Error: locator.tap: Test timeout of 90000ms exceeded.
  9  |   const parts = page.getByRole('complementary', { name: 'Parts library' });
  10 |   await parts.getByRole('textbox', { name: 'Search parts' }).fill('10 kOhm Potentiometer');
  11 |   await parts.getByRole('button', { name: /10 kOhm Potentiometer/ }).tap();
  12 |   await expect(navigation.getByRole('button', { name: 'Bench' })).toHaveAttribute('aria-pressed', 'true');
  13 |   await navigation.getByRole('button', { name: 'Code', exact: true }).tap();
  14 |   await expect(page.getByRole('textbox', { name: 'Sketch editor', exact: true })).toBeVisible();
  15 |   await expect(page.locator('.toolbar .btn-estop')).toBeInViewport();
  16 | });
  17 | 
  18 | test('@e2e no WebGL offers a fallback with project controls', async ({ page }) => {
  19 |   await page.addInitScript(() => {
  20 |     const getContext = HTMLCanvasElement.prototype.getContext;
  21 |     Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  22 |       value: function(this: HTMLCanvasElement, id: string, ...args: unknown[]) {
  23 |         return id.startsWith('webgl') ? null : Reflect.apply(getContext, this, [id, ...args]);
  24 |       },
  25 |     });
  26 |   });
  27 |   const errors: string[] = [];
  28 |   page.on('pageerror', (error) => errors.push(error.message));
  29 |   await page.goto('/#app');
  30 |   await expect(page.getByRole('region', { name: '3D graphics fallback' })).toBeVisible();
  31 |   await page.getByRole('navigation', { name: 'Studio workspace' }).getByRole('button', { name: 'Inspect' }).tap();
  32 |   await expect(page.getByText('Wire by pin', { exact: true })).toBeVisible();
  33 |   expect(errors).toEqual([]);
  34 | });
  35 | 
```