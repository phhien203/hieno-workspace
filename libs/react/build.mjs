// Builds every entry point of package.json to dist, with one file for each source file. The CSS
// stays in @hieno/styles: a component imports it, and the bundler of the app loads it once.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { build } from 'tsdown'

const root = import.meta.dirname
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const names = Object.keys(manifest.exports).map((name) => name.slice(2))

await build({
  cwd: root,
  config: false,
  entry: Object.fromEntries(
    names.map((name) => [`${name}/index`, `${name}/index.ts`]),
  ),
  outDir: 'dist',
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  tsconfig: 'tsconfig.lib.json',
  unbundle: true,
  sourcemap: true,
  // It keeps 'use client' at the start of each file, but warns that it might not.
  logLevel: 'error',
  dts: true,
  deps: { neverBundle: [/^@hieno\//, /^@base-ui\//, /^react/] },
  outExtensions: () => ({ js: '.js', dts: '.d.ts' }),
})

// pnpm links other packages to dist, so it needs a manifest of its own.
const { name, version, license, type, dependencies, peerDependencies } =
  manifest
writeFileSync(
  join(root, 'dist/package.json'),
  JSON.stringify(
    {
      name,
      version,
      license,
      private: true,
      type,
      sideEffects: ['*.css'],
      exports: {
        './package.json': './package.json',
        ...Object.fromEntries(
          names.map((name) => [
            `./${name}`,
            {
              types: `./${name}/index.d.ts`,
              default: `./${name}/index.js`,
            },
          ]),
        ),
      },
      dependencies,
      peerDependencies,
    },
    null,
    2,
  ) + '\n',
)
