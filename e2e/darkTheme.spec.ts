import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('@visual dark workbench accessibility', async ({ page }, info) => {
  await page.goto('/#app');
  await page.getByRole('button', { name: 'Toggle Light or Dark Theme' }).click();
  await expect(page.locator('.studio-shell')).toHaveAttribute('data-theme', 'dark');
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  const findings = violations.map(({ id, impact, nodes }) => ({
    id,
    impact,
    nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
  }));
  await info.attach('axe-dark', { body: JSON.stringify(findings, null, 2), contentType: 'application/json' });
  expect(findings.filter(({ impact }) => impact === 'critical' || impact === 'serious')).toEqual([]);
});
