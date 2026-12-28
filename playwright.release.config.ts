import { defineConfig } from '@playwright/test'

// Run the actual production bundles with the path used by GitHub Pages.
// Keep this separate from the ordinary development server and live site.
const baseURL = 'http://127.0.0.1:5199/slayer-i-barely-know-her/'
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  workers: 1,
  timeout: 150000,
  expect: { timeout: 18000 },
  use: { viewport: { width: 1280, height: 720 }, baseURL, screenshot: 'only-on-failure' },
  projects: [
    {
      name: 'chrome',
      use: {
        browserName: 'chromium',
        channel: 'chrome',
        launchOptions: { args: process.platform === 'darwin' ? ['--use-angle=metal'] : [] },
      },
    },
    { name: 'firefox', use: { browserName: 'firefox' } },
    {
      name: 'firefox-large',
      testMatch: ['**/commands.spec.ts', '**/groups.spec.ts'],
      grep: /Library large text|Library keyboard orders|Royal Library shows|mixed selection lists|disband counts|Shift-drag from a roof|box from a tower|harbour collection/,
      use: {
        browserName: 'firefox',
        launchOptions: { firefoxUserPrefs: { 'font.minimum-size.x-western': 18, 'font.minimum-size.x-unicode': 18 } },
      },
    },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  webServer: {
    command: 'bun run preview --host 127.0.0.1 --port 5199 --strictPort --base /slayer-i-barely-know-her/',
    url: baseURL,
    reuseExistingServer: false,
  },
})
