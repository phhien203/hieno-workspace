import { defineConfig } from '@playwright/test'
import { join } from 'node:path'

// The tests of @hieno/angular read this.
process.env['HN_PACKAGE'] = 'react'

const url = `http://localhost:${process.env['HN_PORT'] ?? 6101}`

// The baselines are those of @hieno/angular: both packages have to look the same. They are made
// on the GitHub runner, so fonts can render differently on other systems. HN_BASELINES is a
// directory with baselines of @hieno/angular that were made on this computer.
const baselines =
  process.env['HN_BASELINES'] ??
  join(import.meta.dirname, '../angular/e2e/baselines')

export default defineConfig({
  testMatch: '*.e2e.ts',
  projects: [
    { name: 'react', testDir: 'e2e' },
    // The stories have the same names and the same classes, so the tests of @hieno/angular in a
    // browser also have to pass here.
    {
      name: 'shared',
      testDir: '../angular/e2e',
      testIgnore: 'visual.e2e.ts',
    },
  ],
  outputDir: 'test-output/results',
  fullyParallel: true,
  forbidOnly: Boolean(process.env['CI']),
  updateSnapshots: 'none',
  snapshotPathTemplate: `${baselines}/{arg}{ext}`,
  expect: { toHaveScreenshot: { threshold: 0.02, maxDiffPixels: 3 } },
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'test-output/report' }],
  ],
  // The same as in @hieno/angular, where the reasons are.
  use: {
    baseURL: url,
    viewport: { width: 900, height: 300 },
    launchOptions: {
      args: ['--disable-skia-runtime-opts', '--disable-partial-raster'],
    },
  },
  webServer: {
    command: `node_modules/.bin/vite preview --outDir ${process.env['HN_STORYBOOK'] ?? 'dist-storybook'} --host 127.0.0.1 --port ${new URL(url).port} --strictPort`,
    url,
  },
})
