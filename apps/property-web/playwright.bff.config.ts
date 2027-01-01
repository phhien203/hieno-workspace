import { defineConfig, devices } from '@playwright/test'

const command = (folder: string) =>
  `node --env-file=${folder}/dev.env ${folder}/src/main.ts`

/** The app with the real BFF, API and Keycloak. It needs `infra/property/compose.yaml`. */
export default defineConfig({
  testDir: './e2e-bff',
  outputDir: './test-output',
  forbidOnly: !!process.env['CI'],
  reporter: 'list',
  // They share one database.
  workers: 1,
  use: { baseURL: 'http://localhost:4325', ...devices['Desktop Chrome'] },
  webServer: [
    {
      command: command('../property-api'),
      url: 'http://localhost:3002/ready',
      reuseExistingServer: !process.env['CI'],
    },
    {
      command: command('../property-bff'),
      url: 'http://localhost:3001/health',
      reuseExistingServer: !process.env['CI'],
    },
    {
      command: 'ng serve --configuration bff',
      url: 'http://localhost:4325',
      reuseExistingServer: !process.env['CI'],
      timeout: 180_000,
    },
  ],
})
