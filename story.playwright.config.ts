import { defineConfig } from '@playwright/test'
import config from './playwright.config'

const port = Number(process.env.CAMPAIGN_PORT ?? 54993)
const baseURL = 'http://127.0.0.1:' + port + '/'
const outDir = process.env.CAMPAIGN_BUILD ?? 'dist'
export default defineConfig({
  ...config,
  workers: 1,
  testDir: 'tools',
  testMatch: ['storyJourney.spec.ts', 'storyFields.spec.ts'],
  timeout: 2_100_000,
  outputDir: process.env.CAMPAIGN_OUTPUT ?? 'playwright-report/campaigns/through',
  use: { ...config.use, baseURL, viewport: { width: 1440, height: 900 } },
  webServer: {
    command: 'bun run preview --host 127.0.0.1 --port ' + port + ' --strictPort --outDir ' + outDir,
    url: baseURL,
    reuseExistingServer: false,
  },
})
