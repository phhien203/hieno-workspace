// Runs Playwright in the official container of the installed version, so that
// fonts render the same on every computer and in CI. Run it from a project;
// arguments go to `playwright test`. It needs Docker.
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const project = process.cwd()
const { version } = createRequire(join(project, 'package.json'))(
  '@playwright/test/package.json',
)
const user = process.getuid
  ? ['--user', `${process.getuid()}:${process.getgid()}`]
  : []

const { status, error } = spawnSync(
  'docker',
  [
    'run',
    '--rm',
    '--init',
    '--ipc=host',
    ...user,
    ...['--env', 'HOME=/tmp'],
    ...['--env', `CI=${process.env.CI ?? ''}`],
    ...['--volume', `${root}:${root}`],
    ...['--workdir', project],
    // The baselines are made on x64.
    ...['--platform', 'linux/amd64'],
    `mcr.microsoft.com/playwright:v${version}-noble`,
    'node_modules/.bin/playwright',
    'test',
    ...process.argv.slice(2),
  ],
  { stdio: 'inherit' },
)

if (error) console.error(`Could not start Docker: ${error.message}`)
process.exit(status ?? 1)
