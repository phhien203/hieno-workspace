// Fails if built output refers to Helsinki Grotesk or to City of Helsinki
// servers, if a package bundles a font, if a Storybook lacks a license notice, or if
// @hieno/angular or @hieno/react exports a name without the Hn prefix, such as one from
// Brain or Base UI. Run it after building the packages, the Storybooks and the SSR app.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const PACKAGES = [
  'libs/design-system/tokens/dist',
  'libs/design-system/styles/dist',
  'libs/design-system/angular/dist',
  'libs/design-system/react/dist',
]
const NOTICES = {
  'libs/design-system/angular/dist-storybook': [
    'LICENSE',
    'THIRD_PARTY_NOTICES.md',
  ],
  'libs/design-system/react/dist-storybook': [
    'LICENSE',
    'THIRD_PARTY_NOTICES.md',
    'libs/design-system/react/THIRD_PARTY_NOTICES.md',
  ],
}
const OUTPUTS = [...PACKAGES, ...Object.keys(NOTICES), 'apps/ssr/dist']
const FORBIDDEN = [
  ['Helsinki Grotesk', /helsinki[\s_-]*grotesk/i],
  ['a City of Helsinki server', /\b(hel\.(fi|ninja)|helsinki\.fi)\b/i],
]
const problems = []

function filesIn(directory) {
  return readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
}

for (const output of OUTPUTS) {
  const directory = join(root, output)
  const files = existsSync(directory) ? filesIn(directory) : []
  if (files.length === 0) problems.push(`${output}: not built`)

  for (const file of files) {
    // latin1 keeps ASCII names readable inside binary files such as fonts.
    const text = `${file}\n${readFileSync(file, 'latin1')}`
    for (const [label, pattern] of FORBIDDEN) {
      if (pattern.test(text)) {
        problems.push(`${relative(root, file)}: refers to ${label}`)
      }
    }
  }
}

// Apps load the Brand typeface themselves.
for (const output of PACKAGES) {
  const directory = join(root, output)
  for (const file of existsSync(directory) ? filesIn(directory) : []) {
    if (
      /\.(woff2?|ttf|otf|eot)$/i.test(file) ||
      /@font-face|data:(font|application\/(x-)?font)/i.test(
        readFileSync(file, 'latin1'),
      )
    ) {
      problems.push(`${relative(root, file)}: bundles a font`)
    }
  }
}

// Bundlers may escape line breaks, so notices are compared line by line.
for (const [output, notices] of Object.entries(NOTICES)) {
  const directory = join(root, output)
  const scripts = existsSync(directory)
    ? filesIn(directory)
        .filter((file) => file.endsWith('.js'))
        .map((file) => readFileSync(file, 'utf8'))
        .join('\n')
    : ''
  for (const notice of notices) {
    const lines = readFileSync(join(root, notice), 'utf8').split('\n')
    for (const line of lines.filter((line) => /^Copyright /.test(line))) {
      if (!scripts.includes(line)) {
        problems.push(`${output}: lacks "${line}" from ${notice}`)
      }
    }
  }
}

function exportedNames(declarations) {
  const lists = declarations.matchAll(/^export (?:type )?\{([^}]*)\}/gm)
  const single = declarations.matchAll(
    /^export (?:declare )?(?:abstract )?(?:class|const|enum|function|interface|let|type) (\w+)/gm,
  )
  return [
    ...[...lists].flatMap(([, names]) =>
      names
        .split(',')
        .map((name) => name.trim().split(/\s+/).at(-1))
        .filter(Boolean),
    ),
    ...[...single].map(([, name]) => name),
  ]
}

// In @hieno/react, only the entry points are public.
const angular = join(root, 'libs/design-system/angular/dist/types')
const react = join(root, 'libs/design-system/react/dist')
const declarationFiles = [
  ...(existsSync(angular) ? filesIn(angular) : []).filter((file) =>
    file.endsWith('.d.ts'),
  ),
  ...(existsSync(react) ? filesIn(react) : []).filter(
    (file) =>
      basename(file) === 'index.d.ts' &&
      dirname(file) !== join(react, 'shared'),
  ),
]
for (const file of declarationFiles) {
  const declarations = readFileSync(file, 'utf8')
  if (/^export \*/m.test(declarations)) {
    problems.push(`${relative(root, file)}: uses "export *"`)
  }
  for (const name of exportedNames(declarations)) {
    if (!/^(Hn|hn|HN_|useHn)/.test(name)) {
      problems.push(`${relative(root, file)}: exports "${name}"`)
    }
  }
}

if (problems.length > 0) {
  console.error('Built output has problems:')
  for (const problem of problems) console.error(`  ${problem}`)
  process.exit(1)
}
