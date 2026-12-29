import type { StorybookConfig } from '@storybook/angular-vite'

const config: StorybookConfig = {
  framework: {
    name: '@storybook/angular-vite',
    options: { tsconfig: '.storybook/tsconfig.json' },
  },
  stories: ['../*/*.stories.ts'],
  addons: ['@storybook/addon-docs', '@storybook/addon-vitest'],
  core: { disableTelemetry: true },
}

export default config
