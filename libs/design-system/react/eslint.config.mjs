import hooks from 'eslint-plugin-react-hooks'
import base from '../../../eslint.config.mjs'

const BOUNDARIES = '@nx/enforce-module-boundaries'
const [severity, options] = base.find((config) => config.rules?.[BOUNDARIES])
  .rules[BOUNDARIES]

export default [
  ...base,
  {
    files: ['**/*.ts', '**/*.tsx'],
    plugins: { 'react-hooks': hooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
    },
  },
  {
    // Examples import the package as an app does, because the documentation shows them.
    files: ['*/examples/*.tsx', '*/*.stories.tsx'],
    rules: {
      [BOUNDARIES]: [
        severity,
        { ...options, allowCircularSelfDependency: true },
      ],
    },
  },
]
