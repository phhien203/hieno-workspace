import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// These tests read the built files, as an app would.
const css = readFileSync(new URL('./dist/tokens.css', import.meta.url), 'utf8')
const data = JSON.parse(
  readFileSync(new URL('./dist/tokens.json', import.meta.url), 'utf8'),
)

const declarations = new Map(
  [...css.matchAll(/^\s*(--[\w-]+):\s*(.+);$/gm)].map(([, name, value]) => [
    name,
    value,
  ]),
)
const roles = data.filter((token) => token.tier === 'role')
const primitives = data.filter((token) => token.tier === 'primitive')
const CATEGORIES = [
  'color',
  'spacing',
  'typography',
  'border',
  'shadow',
  'breakpoint',
]

/** Follows `var()` references in the CSS until it reaches a plain value. */
function resolve(name) {
  const value = declarations.get(name)
  const reference = value?.match(/^var\((--[\w-]+)\)$/)?.[1]
  return reference ? resolve(reference) : value
}

describe('token output', () => {
  it('describes every CSS custom property in the data', () => {
    expect(data.map((token) => token.name).sort()).toEqual(
      [...declarations.keys()].sort(),
    )
    for (const token of data) expect(resolve(token.name)).toBe(token.value)
  })

  it.each(CATEGORIES)('covers %s in both tiers', (category) => {
    const tiers = data
      .filter((token) => token.category === category)
      .map((token) => token.tier)

    expect(new Set(tiers)).toEqual(new Set(['primitive', 'role']))
  })

  it('has no other categories', () => {
    expect(new Set(data.map((token) => token.category))).toEqual(
      new Set(CATEGORIES),
    )
  })

  it.each(roles.map((token) => token.name))(
    '%s points to an existing Primitive Token',
    (name) => {
      const reference = declarations.get(name)?.match(/^var\((.+)\)$/)?.[1]

      expect(primitives.map((token) => token.name)).toContain(reference)
      expect(resolve(name)).toBeTruthy()
    },
  )
})

describe('Brand', () => {
  it('uses the temporary colour for actions', () => {
    expect(resolve('--hn-color-action')).toBe('#5b2a86')
  })

  it('uses Inter with a system font fallback, without loading it', () => {
    for (const role of ['control', 'body', 'heading']) {
      expect(resolve(`--hn-${role}-font-family`)).toBe(
        'Inter, system-ui, sans-serif',
      )
    }
    expect(css).not.toMatch(/@font-face|@import|url\(/)
  })
})
