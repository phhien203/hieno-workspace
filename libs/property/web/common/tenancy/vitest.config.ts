import angular from '@analogjs/vite-plugin-angular'
import { join } from 'node:path'
import { defineConfig } from 'vitest/config'

const root = import.meta.dirname

export default defineConfig({
  root,
  plugins: [angular({ tsconfig: join(root, 'tsconfig.json') })],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.spec.ts'],
    setupFiles: ['./test-setup.ts'],
  },
})
