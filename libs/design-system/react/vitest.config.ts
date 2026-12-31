import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import react from '@vitejs/plugin-react'
import { playwright } from '@vitest/browser-playwright'
import { join } from 'node:path'
import { defineConfig } from 'vitest/config'

const root = import.meta.dirname

const BASE_UI = [
  'autocomplete',
  'avatar',
  'collapsible',
  'combobox',
  'context-menu',
  'dialog',
  'direction-provider',
  'field',
  'menu',
  'menubar',
  'merge-props',
  'popover',
  'preview-card',
  'toggle',
  'tooltip',
  'use-render',
]

export default defineConfig({
  root,
  test: {
    projects: [
      {
        root,
        plugins: [react()],
        test: {
          name: 'unit',
          environment: 'jsdom',
          include: ['*/*.spec.{ts,tsx}'],
          setupFiles: ['./test-setup.ts'],
        },
      },
      {
        root,
        plugins: [storybookTest({ configDir: join(root, '.storybook') })],
        // Otherwise one broken file covers the stories of the others.
        server: { hmr: { overlay: false } },
        // Vite would find some of these during the run, and load the page again in the middle of a
        // test.
        optimizeDeps: {
          include: [
            ...BASE_UI.map((part) => `@base-ui/react/${part}`),
            'lucide-react',
            'react-dom',
            'react-hook-form',
          ],
        },
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
})
