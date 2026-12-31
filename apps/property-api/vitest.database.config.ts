import { defineConfig } from 'vitest/config'

/** Needs the services of `infra/property/compose.yaml`. */
export default defineConfig({
  test: { include: ['src/**/*.database.ts'] },
})
