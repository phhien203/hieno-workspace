// Fails unless every third-party dependency uses the pnpm catalog and every
// catalog entry is an exact version. Generators such as `nx g` write ranges like
// ^1.2.3 straight into package.json, bypassing pnpm's catalogMode and saveExact.
// Run with --fix to move those into the catalog at the installed version.
// peerDependencies are skipped: published libraries need ranges there.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { parseDocument } from 'yaml'

const FIELDS = ['dependencies', 'devDependencies', 'optionalDependencies']
const EXACT = /^(npm:.+@)?\d+\.\d+\.\d+([-+][\w.+-]+)?$/
const ALLOWED = /^(catalog|workspace|link|file):/

const fix = process.argv.includes('--fix')
const root = resolve(import.meta.dirname, '..')
const workspacePath = join(root, 'pnpm-workspace.yaml')
const workspace = parseDocument(readFileSync(workspacePath, 'utf8'))
const problems = []
let workspaceChanged = false

function exactVersion(fromDir, name, spec) {
  if (EXACT.test(spec)) return spec
  if (spec.includes(':')) return undefined
  for (let dir = fromDir; ; dir = dirname(dir)) {
    const file = join(dir, 'node_modules', name, 'package.json')
    if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8')).version
    if (dir === root) return undefined
  }
}

const files = execFileSync(
  'git',
  [
    'ls-files',
    '--cached',
    '--others',
    '--exclude-standard',
    '--',
    'package.json',
    '**/package.json',
  ],
  { cwd: root, encoding: 'utf8' },
)
  .split('\n')
  .filter((file) => file && existsSync(join(root, file)))

for (const file of files) {
  const path = join(root, file)
  const manifest = JSON.parse(readFileSync(path, 'utf8'))
  let changed = false

  for (const field of FIELDS) {
    for (const [name, spec] of Object.entries(manifest[field] ?? {})) {
      if (ALLOWED.test(spec)) continue

      const existing = workspace.getIn(['catalog', name])
      const version = existing ?? exactVersion(dirname(path), name, spec)
      if (!fix || !version) {
        problems.push(`${file}: ${field}.${name} = "${spec}"`)
        continue
      }

      if (!existing) {
        workspace.setIn(['catalog', name], version)
        workspaceChanged = true
      }
      manifest[field][name] = 'catalog:'
      changed = true
      console.log(`${file}: ${name} ${spec} -> catalog (${version})`)
    }
  }

  if (changed) writeFileSync(path, JSON.stringify(manifest, null, 2) + '\n')
}

const { catalog = {}, catalogs = {} } = workspace.toJS()
for (const [label, entries] of [
  ['catalog', catalog],
  ...Object.entries(catalogs).map(([key, value]) => [`catalogs.${key}`, value]),
]) {
  for (const [name, spec] of Object.entries(entries ?? {})) {
    if (!EXACT.test(spec)) {
      problems.push(`pnpm-workspace.yaml: ${label}.${name} = "${spec}"`)
    }
  }
}

if (workspaceChanged) {
  workspace.get('catalog').items.sort((a, b) => {
    const [x, y] = [String(a.key), String(b.key)]
    return x < y ? -1 : x > y ? 1 : 0
  })
  writeFileSync(workspacePath, workspace.toString({ singleQuote: true }))
}

if (problems.length > 0) {
  console.error(
    'Third-party dependencies must use "catalog:" with exact versions:',
  )
  for (const problem of problems) console.error(`  ${problem}`)
  console.error(
    'For package.json entries, run "pnpm deps:pin && pnpm install". Edit catalog entries by hand.',
  )
  process.exit(1)
}
