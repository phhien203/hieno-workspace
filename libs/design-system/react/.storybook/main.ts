import type { StorybookConfig } from '@storybook/react-vite'
import react from '@vitejs/plugin-react'
import remarkGfm from 'remark-gfm'

// HN_ONLY=tabs,accordion shows only these directories, which starts and builds faster.
const only = process.env['HN_ONLY']
const directory = only ? `@(${only.replaceAll(',', '|')})` : '*'

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: [
    './*/*.mdx',
    './*/*.stories.tsx',
    `../${directory}/*.mdx`,
    `../${directory}/*.stories.tsx`,
  ],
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
  typescript: {
    reactDocgen: 'react-docgen-typescript',
    reactDocgenTypescriptOptions: {
      // Native attributes and the props of Base UI would hide our own.
      propFilter: ({ parent }) => !parent?.fileName.includes('node_modules'),
      shouldExtractLiteralValuesFromEnum: true,
      shouldRemoveUndefinedFromOptional: true,
    },
  },
  viteFinal: (vite) => ({
    ...vite,
    plugins: [...(vite.plugins ?? []), react()],
  }),
}

export default config
