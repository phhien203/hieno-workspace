import type { StorybookConfig } from '@storybook/angular-vite'
import remarkGfm from 'remark-gfm'

const config: StorybookConfig = {
  framework: {
    name: '@storybook/angular-vite',
    options: { tsconfig: '.storybook/tsconfig.json' },
  },
  stories: ['./*/*.mdx', './*/*.stories.ts', '../*/*.mdx', '../*/*.stories.ts'],
  storySorts: [
    [
      'Foundations',
      ['Tokens', 'Icons', 'Overriding styles'],
      'Components',
      'Status',
      ['Components', 'Licences'],
    ],
  ],
  addons: [
    {
      name: '@storybook/addon-docs',
      options: {
        // Adds tables to MDX.
        mdxPluginOptions: {
          mdxCompileOptions: { remarkPlugins: [remarkGfm] },
        },
      },
    },
    '@storybook/addon-a11y',
    '@storybook/addon-vitest',
    'storybook-addon-pseudo-states',
  ],
  core: { disableTelemetry: true },
}

export default config
