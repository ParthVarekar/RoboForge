import { defineConfig } from '@playwright/test';

const baseURL = new URL(process.env.BASE_URL ?? 'http://127.0.0.1:8060');
const managedServer = process.env.ROBOFORGE_EXTERNAL_SERVER !== '1';
const outputDir = process.env.ROBOFORGE_TEST_ARTIFACTS ?? 'test-results';
const devServer = process.env.ROBOFORGE_BROWSER_BUILD === 'dev';
if (managedServer && (baseURL.protocol !== 'http:' || baseURL.hostname !== '127.0.0.1' || !baseURL.port)) {
  throw new Error('The managed test server requires an HTTP loopback BASE_URL with an explicit port.');
}

export default defineConfig({
  testDir: './e2e',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  forbidOnly: true,
  retries: 0,
  workers: 1,
  outputDir,
  reporter: [['list'], ['json', { outputFile: `${outputDir}/results.json` }]],
  use: {
    baseURL: baseURL.href,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } } },
    { name: 'firefox', testIgnore: '**/performance.spec.ts', use: { browserName: 'firefox' } },
    { name: 'webkit', testIgnore: '**/performance.spec.ts', use: { browserName: 'webkit' } },
  ],
  webServer: managedServer ? {
    command: devServer ? `bun run dev --port ${baseURL.port}` : 'bun run start',
    env: { PORT: baseURL.port, ROBOFORGE_ENABLE_REMOTE_AI: '0' },
    url: baseURL.href,
    timeout: 90_000,
    reuseExistingServer: false,
  } : undefined,
});
