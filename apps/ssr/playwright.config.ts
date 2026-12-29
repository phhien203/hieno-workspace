import { defineConfig, devices } from '@playwright/test'

const port = 4310

export default defineConfig({
  testDir: './e2e',
  outputDir: './test-output',
  forbidOnly: !!process.env['CI'],
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    ...devices['Desktop Chrome'],
  },
  webServer: {
    command: 'node dist/server/server.mjs',
    env: { PORT: String(port) },
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
  },
})
