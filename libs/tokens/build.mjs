import { rmSync } from 'node:fs'
import { join } from 'node:path'
import StyleDictionary from 'style-dictionary'

const root = import.meta.dirname
rmSync(join(root, 'dist'), { recursive: true, force: true })

// Every group of Primitive Tokens belongs to one category of documentation. A
// Role Token has the category of the Primitive Token that it points to.
const CATEGORIES = {
  color: 'color',
  spacing: 'spacing',
  'layout-spacing': 'spacing',
  size: 'spacing',
  'font-family': 'typography',
  'font-size': 'typography',
  'font-weight': 'typography',
  'line-height': 'typography',
  'border-width': 'border',
  shadow: 'shadow',
  breakpoint: 'breakpoint',
  'container-width': 'breakpoint',
}

const cssName = (path) => ['hn', ...path.slice(1)].join('-')

function describeToken(token) {
  const [tier] = token.path
  const target =
    tier === 'role'
      ? String(token.original.$value).match(/^\{(primitive\..+)\}$/)?.[1]
      : undefined
  if (tier === 'role' && !target) {
    throw new Error(`${token.name} must point to a Primitive Token`)
  }

  const [, group] = target?.split('.') ?? token.path
  const category = CATEGORIES[group]
  if (!category) throw new Error(`"${group}" has no category`)

  return {
    name: `--${token.name}`,
    tier,
    category,
    group,
    value: String(token.$value),
    ...(target && { reference: `--${cssName(target.split('.'))}` }),
    ...(token.$description && { description: token.$description }),
  }
}

const transforms = ['hieno/name', 'fontFamily/css', 'shadow/css/shorthand']
const buildPath = `${join(root, 'dist')}/`

const dictionary = new StyleDictionary({
  source: [join(root, 'src/tokens.json')],
  log: { warnings: 'error' },
  hooks: {
    transforms: {
      // The tier (primitive or role) organises the source but is not part of
      // the public name: primitive.color.brand becomes --hn-color-brand.
      'hieno/name': {
        type: 'name',
        transform: (token) => cssName(token.path),
      },
    },
    formats: {
      'hieno/data': ({ dictionary }) =>
        `${JSON.stringify(dictionary.allTokens.map(describeToken), null, 2)}\n`,
    },
  },
  platforms: {
    css: {
      transforms,
      buildPath,
      files: [
        {
          destination: 'tokens.css',
          format: 'css/variables',
          options: {
            selector: ['@layer hieno', ':root'],
            outputReferences: true,
            formatting: { commentStyle: 'none' },
          },
        },
      ],
    },
    data: {
      transforms,
      buildPath,
      files: [{ destination: 'tokens.json', format: 'hieno/data' }],
    },
  },
})

await dictionary.buildAllPlatforms()
