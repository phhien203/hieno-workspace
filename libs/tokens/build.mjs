import { rmSync } from 'node:fs'
import { join } from 'node:path'
import StyleDictionary from 'style-dictionary'

const root = import.meta.dirname
rmSync(join(root, 'dist'), { recursive: true, force: true })

const dictionary = new StyleDictionary({
  source: [join(root, 'src/tokens.json')],
  log: { warnings: 'error' },
  hooks: {
    transforms: {
      // The tier (primitive or role) organises the source but is not part of
      // the public name: primitive.color.brand becomes --hn-color-brand.
      'hieno/name': {
        type: 'name',
        transform: (token) => ['hn', ...token.path.slice(1)].join('-'),
      },
    },
  },
  platforms: {
    css: {
      transforms: ['hieno/name', 'fontFamily/css'],
      buildPath: `${join(root, 'dist')}/`,
      files: [
        {
          destination: 'tokens.css',
          format: 'css/variables',
          options: {
            selector: ['@layer hieno', ':root'],
            outputReferences: true,
          },
        },
      ],
    },
  },
})

await dictionary.buildAllPlatforms()
