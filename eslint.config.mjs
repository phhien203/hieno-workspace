import nx from '@nx/eslint-plugin'
import prettier from 'eslint-config-prettier/flat'

export default [
  ...nx.configs['flat/base'],
  ...nx.configs['flat/typescript'],
  ...nx.configs['flat/javascript'],
  {
    ignores: [
      '**/dist',
      '**/dist-bff',
      '**/dist-storybook',
      '**/test-output',
      '**/.angular',
      '**/coverage',
      '**/out-tsc',
      '**/vite.config.*.timestamp*',
      '**/vitest.config.*.timestamp*',
    ],
  },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    rules: {
      '@nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: true,
          allow: [
            '^.*/eslint(\\.base)?\\.config\\.[cm]?[jt]s$',
            // Storybook shows the license files of the repository.
            '^(\\.\\./)+(LICENSE|THIRD_PARTY_NOTICES\\.md)\\?raw$',
          ],
          depConstraints: [
            {
              sourceTag: '*',
              onlyDependOnLibsWithTags: ['*'],
            },
            // The design system knows nothing about the apps that use it.
            {
              sourceTag: 'scope:design-system',
              onlyDependOnLibsWithTags: ['scope:design-system'],
            },
            // Where the code of the property platform can run. These apply to the apps too.
            {
              sourceTag: 'platform:shared',
              onlyDependOnLibsWithTags: ['platform:shared'],
            },
            {
              sourceTag: 'platform:web',
              onlyDependOnLibsWithTags: [
                'platform:web',
                'platform:shared',
                'scope:design-system',
              ],
            },
            {
              sourceTag: 'platform:server',
              onlyDependOnLibsWithTags: ['platform:server', 'platform:shared'],
              notDependOnLibsWithTags: ['type:mock'],
            },
            // In the property platform, features do not know each other or the mock backend.
            {
              sourceTag: 'type:contract',
              onlyDependOnLibsWithTags: [],
            },
            {
              sourceTag: 'type:util',
              onlyDependOnLibsWithTags: ['type:contract'],
            },
            // Only the servers use it, never the code for the browser.
            {
              sourceTag: 'type:server',
              onlyDependOnLibsWithTags: ['type:contract'],
            },
            {
              sourceTag: 'type:ui',
              onlyDependOnLibsWithTags: [
                'type:contract',
                'type:util',
                'scope:design-system',
              ],
            },
            {
              sourceTag: 'type:mock',
              onlyDependOnLibsWithTags: ['type:contract', 'type:util'],
            },
            {
              sourceTag: 'type:data-access',
              onlyDependOnLibsWithTags: ['type:contract'],
            },
            {
              sourceTag: 'type:feature',
              onlyDependOnLibsWithTags: [
                'type:data-access',
                'type:contract',
                'type:util',
                'type:ui',
                'scope:design-system',
              ],
            },
          ],
        },
      ],
    },
  },
  prettier,
]
