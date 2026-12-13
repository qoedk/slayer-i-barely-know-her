import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  timeout: 90000,
  expect: { timeout: 12000 },
  use: {
    viewport: { width: 1280, height: 720 },
    baseURL: process.env.GAME_URL ?? 'http://127.0.0.1:5187/',
    channel: process.env.PW_BROWSER ?? 'chrome',
    screenshot: 'only-on-failure',
    launchOptions: { args: process.platform === 'darwin' ? ['--use-angle=metal'] : [] },
  },
  webServer: {
    command: 'bun run dev --host 127.0.0.1 --port 5187 --strictPort',
    url: process.env.GAME_URL ?? 'http://127.0.0.1:5187/',
    reuseExistingServer: true,
  },
})
