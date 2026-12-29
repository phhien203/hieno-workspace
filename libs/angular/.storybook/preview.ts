// Storybook is an app that uses Hieno, so it loads the Brand typeface itself.
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-700.css'
import type { Preview } from '@storybook/angular-vite'

const preview: Preview = {
  tags: ['autodocs'],
}

export default preview
