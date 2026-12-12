import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Route } from '@playwright/test';

const developersChunk = /\/(?:assets\/DevelopersPage-[^/?]+\.js|src\/landing\/DevelopersPage\.tsx)(?:\?.*)?$/;
const entryScript = /\/(?:assets\/index-[^/?]+\.js|src\/main\.tsx)(?:\?.*)?$/;

test('@e2e the footer opens the Developers page and returns home', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('contentinfo').getByRole('link', { name: 'Developers', exact: true }).click();
  await expect(page).toHaveURL(/#developers$/);
  await expect(page.getByRole('heading', { name: 'Meet the developers' })).toBeFocused();
  for (const [name, github, linkedin] of [
    ['Parth Varekar', 'https://github.com/parthvarekar', 'https://www.linkedin.com/in/parth-varekar-601432344/'],
    ['Om Tawde', 'https://github.com/omtawde09', 'https://www.linkedin.com/in/omtawde/'],
    ['Jimeet Trivedi', 'https://github.com/JimeetCoder', 'https://www.linkedin.com/in/jimeet-trivedi-129108357/'],
  ] as const) {
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: `${name} on GitHub` })).toHaveAttribute('href', github);
    await expect(page.getByRole('link', { name: `${name} on LinkedIn` })).toHaveAttribute('href', linkedin);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  expect(await page.locator('.developer-card').first().evaluate((card) => getComputedStyle(card).animationName)).toBe('none');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.getByRole('contentinfo').getByRole('link', { name: 'Back to RoboForge' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Turn a project idea into a wired circuit you can test.');
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Meet the developers' })).toBeVisible();
});

test('@e2e a pending route shows loading and a failed chunk can be reloaded', async ({ page }) => {
  let failChunk: () => void = () => {};
  const pendingChunk = new Promise<void>((resolve) => { failChunk = resolve; });
  await page.route(developersChunk, async (route) => {
    await pendingChunk;
    await route.fulfill({ status: 503, headers: { 'cache-control': 'no-store' } });
  }, { times: 1 });
  await page.goto('/');
  await page.getByRole('link', { name: 'Developers', exact: true }).click();
  try {
    await expect(page.getByRole('status').filter({ hasText: 'Opening the Developers page' })).toBeVisible();
  } finally {
    failChunk();
  }

  await expect(page.getByRole('heading', { name: 'RoboForge hit a problem' })).toBeFocused();
  await page.getByRole('button', { name: 'Reload page' }).click();
  await expect(page.getByRole('heading', { name: 'Meet the developers' })).toBeVisible();
});

test('@e2e startup failure and an unknown route offer recovery', async ({ page }) => {
  // the app script stays unreachable until the network comes back (Firefox retries a failed module fetch once,
  // so a single blocked request is not an outage there)
  const outage = (route: Route) => route.abort();
  await page.route(entryScript, outage);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'RoboForge couldn’t start' })).toBeVisible();
  await page.unroute(entryScript, outage);
  await page.getByRole('button', { name: 'Reload page' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Turn a project idea into a wired circuit you can test.');

  await page.goto('/#missing-page');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeFocused();
  await page.getByRole('link', { name: 'Back to home' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Turn a project idea into a wired circuit you can test.');
});
