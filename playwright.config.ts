import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, devices } from '@playwright/test'

const PORT = 4180
const BASE_URL = `http://127.0.0.1:${PORT}`

// The project pins Playwright 1.66, whose default browser build (1259) may not be
// downloaded in this offline environment. Fall back to the installed Chromium 1255.
const bundled = path.join(
  process.env.LOCALAPPDATA ?? '',
  'ms-playwright',
  'chromium-1255',
  'chrome-win64',
  'chrome.exe'
)
const executablePath = fs.existsSync(bundled) ? bundled : undefined

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 180_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  outputDir: 'test-results',
  use: {
    baseURL: BASE_URL,
    locale: 'ar',
    actionTimeout: 20_000,
    navigationTimeout: 30_000,
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: { executablePath }
  },
  projects: [
    {
      name: 'mobile',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true
      }
    },
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1366, height: 900 },
        deviceScaleFactor: 1
      }
    }
  ],
  webServer: {
    command: `npm run preview -- --host 127.0.0.1 --port ${PORT}`,
    url: BASE_URL,
    // Always boot a fresh preview of ./dist so E2E never runs against a stale bundle.
    reuseExistingServer: false,
    timeout: 60_000
  }
})
