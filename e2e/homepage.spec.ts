import { expect, test } from '@playwright/test';
import { EXAMPLE_PROJECTS } from '../src/catalog/exampleProjects';

const startCard = (page: import('@playwright/test').Page) => page.getByRole('region', { name: 'What do you want to build?' });

test('@e2e a description typed on the homepage opens a new project and is planned in the Design chat', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  const prompt = EXAMPLE_PROJECTS[0]!.prompt;
  await page.getByLabel('Describe your project').fill(prompt);
  await page.getByRole('button', { name: 'Start building' }).click();

  // the prompt goes straight to the Design chat; the one-time address is replaced so a reload does not resend it
  const build = page.getByRole('button', { name: 'Build on the bench' });
  await expect(build).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(prompt, { exact: true })).toBeVisible();
  await expect(page).toHaveURL(/#app$/);
  await expect(startCard(page)).toHaveCount(0);

  await build.click();
  await page.getByTitle('Finish now').click();
  await expect(page.getByText(/^Built: \d+ steps$/)).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.status-bar')).not.toContainText('Parts 0');
  const parts = await page.locator('.status-bar').getByText(/^Parts/).textContent();

  // a reload reopens the saved project: no start card, and the description is not planned again
  await page.waitForTimeout(1200);
  await page.reload();
  await expect(page.getByLabel('Starter Preset')).toBeVisible();
  await expect(page.locator('.status-bar').getByText(/^Parts/)).toHaveText(parts!);
  await expect(startCard(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Build on the bench' })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('@e2e the studio starts empty, offers examples, and can be closed to add parts by hand', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open Studio', exact: true }).click();
  const card = startCard(page);
  await expect(card).toBeVisible();
  await expect(page.locator('.status-bar')).toContainText('Parts 0');
  await expect(page.getByLabel('Starter Preset')).toHaveValue('empty');
  for (const example of EXAMPLE_PROJECTS) await expect(card.getByRole('button', { name: new RegExp(example.title) })).toBeVisible();

  await card.getByRole('button', { name: 'Add parts myself' }).click();
  await expect(card).toHaveCount(0);
  await expect(page.getByRole('complementary', { name: 'Parts library' }).getByRole('textbox', { name: 'Search parts' })).toBeVisible();
});

test('@e2e an example from the start card is sent to the Design chat once', async ({ page }) => {
  await page.goto('/#app?new=1');
  const example = EXAMPLE_PROJECTS[1]!;
  await startCard(page).getByRole('button', { name: new RegExp(example.title) }).click();
  await expect(page.getByRole('button', { name: 'Build on the bench' })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(example.prompt, { exact: true })).toHaveCount(1);
});

test('@e2e a project tile on the homepage starts that build', async ({ page }) => {
  await page.goto('/#projects');
  const example = EXAMPLE_PROJECTS[EXAMPLE_PROJECTS.length - 1]!;
  await page.locator('#projects').getByRole('button', { name: new RegExp(example.title) }).click();
  await expect(page.getByRole('button', { name: 'Build on the bench' })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(example.prompt, { exact: true })).toBeVisible();
});
