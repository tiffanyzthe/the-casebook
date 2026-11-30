// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
import { defineConfig, devices } from '@playwright/test'

// E2E_BASE_URL points the tests at another server (e.g. `npm run preview`) instead of dev.
const external = process.env.E2E_BASE_URL

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: external ?? 'http://localhost:5188',
  },
  // The Casebook is an iPad app (1194×834 landscape). The iPad project runs WebKit, the engine
  // inside the iOS app, with touch. Chromium at the same size is kept as a quicker second check.
  projects: [
    {
      name: 'ipad',
      use: { ...devices['iPad Pro 11 landscape'] },
    },
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1194, height: 834 },
        launchOptions: {
          args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
        },
        permissions: ['microphone'],
      },
    },
  ],
  webServer: external
    ? undefined
    : {
        command: 'npx vite --port 5188 --strictPort',
        url: 'http://localhost:5188',
        reuseExistingServer: true,
        timeout: 60_000,
      },
})
