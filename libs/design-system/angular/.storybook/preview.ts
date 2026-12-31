// Storybook is an app that uses Hieno, so it loads the Brand typeface itself.
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-700.css'
import type { Preview } from '@storybook/angular-vite'
import { addKeyCodes } from './key-codes'

addKeyCodes()

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    a11y: {
      // A violation fails the story test.
      test: 'error',
      options: {
        runOnly: [
          'wcag2a',
          'wcag2aa',
          'wcag21a',
          'wcag21aa',
          'wcag22aa',
          'best-practice',
        ],
      },
    },
    docs: { canvas: { sourceState: 'shown' } },
  },
}

export default preview
