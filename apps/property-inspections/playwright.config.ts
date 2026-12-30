import { defineConfig, devices } from '@playwright/test'

const port = 4321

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
    // It answers unknown paths with index.html, as the host of the app has to do.
    command: `vite preview --outDir dist/browser --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
  },
})
