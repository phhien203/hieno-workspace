import { defineConfig } from '@playwright/test'

const url = 'http://localhost:6100'

// The baselines are made on the GitHub runner that checks them, because fonts render
// differently on other systems. The workflow "Update visual baselines" makes them.
export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.e2e.ts',
  outputDir: 'test-output/results',
  fullyParallel: true,
  forbidOnly: Boolean(process.env['CI']),
  // A story without a baseline fails, and does not create one.
  updateSnapshots: 'none',
  snapshotPathTemplate: 'e2e/baselines/{arg}{ext}',
  // The default tolerance (0.2) misses small changes to pale colours. The edge of a letter
  // sometimes differs by a pixel between two runs of the same page.
  expect: { toHaveScreenshot: { threshold: 0.02, maxDiffPixels: 3 } },
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'test-output/report' }],
  ],
  use: {
    baseURL: url,
    viewport: { width: 900, height: 300 },
    // Otherwise the edges of icons and letters depend on the processor, and the runners of
    // GitHub do not all have the same one.
    // Without the second one, Chrome sometimes draws only a part of the page again, and the
    // edges of icons keep traces of what was there before.
    launchOptions: {
      args: ['--disable-skia-runtime-opts', '--disable-partial-raster'],
    },
  },
  webServer: {
    command:
      'node_modules/.bin/vite preview --outDir dist-storybook --host 127.0.0.1 --port 6100 --strictPort',
    url,
  },
})
