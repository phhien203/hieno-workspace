import angular from '@analogjs/vite-plugin-angular'
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { storybookAngularVitest } from '@storybook/angular-vite/vitest'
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
        plugins: [angular({ tsconfig: join(root, 'tsconfig.spec.json') })],
        test: {
          name: 'unit',
          environment: 'jsdom',
          include: ['*/*.spec.ts'],
          setupFiles: ['./test-setup.ts'],
        },
      },
      {
        root,
        plugins: [
          storybookAngularVitest({}),
          storybookTest({ configDir: join(root, '.storybook') }),
        ],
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
