import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import react from '@vitejs/plugin-react'
import { playwright } from '@vitest/browser-playwright'
import { join } from 'node:path'
import { defineConfig } from 'vitest/config'

const root = import.meta.dirname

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
