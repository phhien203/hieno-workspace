// Fails when a package.json uses a version range for a third-party package.
// Generators such as `nx g` write ranges like ^1.2.3 directly, bypassing pnpm's
// saveExact. Run with --fix to pin ranges to the currently installed versions.
// peerDependencies are skipped: published libraries need ranges there.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const FIELDS = ['dependencies', 'devDependencies', 'optionalDependencies']
const EXACT = /^(npm:.+@)?\d+\.\d+\.\d+([-+][\w.+-]+)?$/
const LOCAL = /^(workspace|link|file|catalog):/

const fix = process.argv.includes('--fix')
const root = resolve(import.meta.dirname, '..')

function installedVersion(fromDir, name) {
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

const problems = []

for (const file of files) {
  const path = join(root, file)
  const manifest = JSON.parse(readFileSync(path, 'utf8'))
  let changed = false

  for (const field of FIELDS) {
    for (const [name, spec] of Object.entries(manifest[field] ?? {})) {
      if (EXACT.test(spec) || LOCAL.test(spec)) continue

      const version =
        fix && !spec.includes(':')
          ? installedVersion(dirname(path), name)
          : undefined
      if (version) {
        manifest[field][name] = version
        changed = true
        console.log(`${file}: ${name} ${spec} -> ${version}`)
      } else {
        problems.push(`${file}: ${field}.${name} = "${spec}"`)
      }
    }
  }

  if (changed) writeFileSync(path, JSON.stringify(manifest, null, 2) + '\n')
}

if (problems.length > 0) {
  console.error('Dependencies must use exact versions:')
  for (const problem of problems) console.error(`  ${problem}`)
  console.error('Run "pnpm deps:pin" and then "pnpm install" to fix them.')
  process.exit(1)
}
