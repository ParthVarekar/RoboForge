import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { STUDIO_PRESETS } from '../src/catalog/presets';

function observePage(page: Page) {
  const issues: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') issues.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => issues.push(`page: ${error.message}`));
  page.on('requestfailed', (request) => {
    const error = request.failure()?.errorText ?? '';
    if (!/ABORT|CANCEL/i.test(error)) issues.push(`request: ${new URL(request.url()).pathname} ${error}`);
  });
  page.on('response', (response) => {
    if (response.status() >= 400) issues.push(`http: ${new URL(response.url()).pathname} ${response.status()}`);
  });
  return issues;
}

test('@e2e landing can launch the bench and the emergency stop remains available', async ({ page, browser }, info) => {
  const issues = observePage(page);
  await page.goto('/');
  await page.getByRole('link', { name: 'Circuit checks', exact: true }).click();
  const directShort = page.getByRole('tab', { name: 'Direct short', exact: true });
  await expect(directShort).toBeInViewport();
  await directShort.click();
  await expect(directShort).toHaveAttribute('aria-selected', 'true');
  const launch = page.getByRole('button', { name: 'Open Studio', exact: true }).first();
  await expect(launch).toBeVisible();
  await launch.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Starter Preset')).toBeVisible();
  await expect(page.locator('.toolbar .btn-estop')).toBeInViewport();
  await info.attach('browser', { body: browser.version(), contentType: 'text/plain' });
  expect(issues).toEqual([]);
});

test('@e2e every preset can be opened and fitted', async ({ page }, info) => {
  test.setTimeout(240_000);
  const issues = observePage(page);
  await page.goto('/#app');
  const preset = page.getByLabel('Starter Preset');
  const confirm = page.getByRole('button', { name: 'Replace my build' });
  const fit = page.getByRole('button', { name: 'Fit', exact: true });
  const canvas = page.locator('.viewport-canvas canvas').first();
  const fallback = page.getByRole('region', { name: '3D graphics fallback' });
  const rendering = [];
  for (const { id } of STUDIO_PRESETS) {
    if (await preset.inputValue() !== id) {
      await preset.selectOption(id);
      await expect.poll(async () => (await preset.inputValue()) === id || (await confirm.isVisible())).toBe(true);
      if (await confirm.isVisible()) await confirm.click();
    }
    await expect(preset).toHaveValue(id);
    // an empty project opens on the start card, which covers the bench until it is closed
    const addPartsMyself = page.getByRole('button', { name: 'Add parts myself' });
    if (await addPartsMyself.isVisible()) await addPartsMyself.click();
    await expect(canvas.or(fallback).first()).toBeVisible();
    if (await fallback.isVisible()) {
      expect(info.project.name).not.toBe('chromium');
      await expect(fallback.getByRole('button', { name: 'Retry 3D' })).toBeVisible();
      rendering.push({ preset: id, renderer: 'fallback' });
    } else {
      await fit.click({ timeout: 15_000 });
      await expect(canvas).toBeVisible();
      rendering.push({ preset: id, renderer: 'webgl' });
    }
    if (info.project.name === 'chromium') await page.screenshot({ path: info.outputPath(`preset-${id}.png`) });
  }
  await info.attach('preset-renderers', { body: JSON.stringify(rendering, null, 2), contentType: 'application/json' });
  expect(issues).toEqual([]);
});

const viewports = [
  [320, 568], [360, 800], [390, 844], [430, 932], [768, 1024],
  [820, 1180], [1024, 768], [1280, 800], [1440, 900], [1920, 1080],
] as const;

for (const theme of ['light', 'dark'] as const) test(`@visual ${theme} viewport matrix preserves emergency stop and avoids document overflow`, async ({ page }, info) => {
  test.setTimeout(240_000);
  const issues = observePage(page);
  await page.goto('/#app');
  await expect(page.getByLabel('Starter Preset')).toBeVisible();
  const themeToggle = page.getByRole('button', { name: 'Toggle Light or Dark Theme' });
  const shell = page.locator('.studio-shell');
  if (await shell.getAttribute('data-theme') !== theme) await themeToggle.click();
  await expect(shell).toHaveAttribute('data-theme', theme);
  const emergencyStop = page.getByRole('button', { name: 'E-STOP', exact: true });
  const measurements = [];
  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    const dimensions = await page.evaluate(() => ({
      width: innerWidth,
      scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
    }));
    const stop = await emergencyStop.boundingBox();
    const emergencyVisible = stop !== null && stop.x >= 0 && stop.y >= 0 && stop.x + stop.width <= width + 1 && stop.y + stop.height <= height + 1;
    measurements.push({ ...dimensions, height, theme, emergencyVisible });
    if (info.project.name === 'chromium') await page.screenshot({ path: info.outputPath(`${width}x${height}-${theme}.png`), timeout: 45_000 });
  }
  await info.attach('viewport-matrix', { body: JSON.stringify(measurements, null, 2), contentType: 'application/json' });
  expect(issues).toEqual([]);
  expect(measurements.filter(({ scrollWidth, width, emergencyVisible }) => scrollWidth > width + 1 || !emergencyVisible)).toEqual([]);
});

test('@visual landing and bench accessibility', async ({ page }, info) => {
  const findings = [];
  for (const route of ['/', '/#app']) {
    await page.goto(route);
    if (route === '/') await expect(page.getByRole('button', { name: 'Open Studio' }).first()).toBeVisible();
    else await expect(page.getByLabel('Starter Preset')).toBeVisible();
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    findings.push(...result.violations.map(({ id, impact, nodes }) => ({ route, id, impact, targets: nodes.map(({ target }) => target) })));
  }
  await info.attach('axe', { body: JSON.stringify(findings, null, 2), contentType: 'application/json' });
  expect(findings.filter(({ impact }) => impact === 'critical' || impact === 'serious')).toEqual([]);
});

test('@perf initial landing and studio render timings', async ({ page, browser }, info) => {
  const issues = observePage(page);
  const measurements = [];
  for (const [route, ready] of [
    ['/', page.getByRole('button', { name: 'Open Studio', exact: true }).first()],
    ['/#app', page.getByLabel('Starter Preset')],
  ] as const) {
    const start = performance.now();
    await page.goto(route);
    await expect(ready).toBeVisible();
    measurements.push({ route, timeToControlMs: Math.round(performance.now() - start) });
  }
  await info.attach('load-timings', {
    body: JSON.stringify({ browser: browser.version(), platform: process.platform, measurements }, null, 2),
    contentType: 'application/json',
  });
  expect(issues).toEqual([]);
});
