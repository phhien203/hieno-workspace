import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const data = JSON.parse(
  readFileSync(new URL('./dist/tokens.json', import.meta.url), 'utf8'),
)
const roles = new Map(
  data
    .filter((token) => token.tier === 'role' && token.category === 'color')
    .map((token) => [token.name.replace('--hn-color-', ''), token.value]),
)

// WCAG 2.2 AA: 4.5:1 for text (1.4.3), 3:1 for controls and graphics (1.4.11).
const TEXT = 4.5
const CONTROL = 3

// [foreground, background, minimum]
const PAIRS = [
  ['text', 'surface', TEXT],
  ['text', 'surface-muted', TEXT],
  ['text', 'action-subtle', TEXT],
  ['text', 'error-surface', TEXT],
  ['text', 'success-surface', TEXT],
  ['text', 'alert-surface', TEXT],
  ['text', 'info-surface', TEXT],
  ['text', 'neutral-surface', TEXT],
  ['text', 'neutral-surface-hover', TEXT],
  ['text', 'alert-bright', TEXT],
  ['text-muted', 'surface', TEXT],
  ['text-muted', 'surface-muted', TEXT],
  ['link', 'surface', TEXT],
  ['link', 'surface-muted', TEXT],
  ['link', 'action-subtle', TEXT],
  ['link-visited', 'surface', TEXT],
  ['link-visited', 'surface-muted', TEXT],
  ['link-visited', 'action-subtle', TEXT],
  ['on-action', 'action', TEXT],
  ['on-action', 'action-hover', TEXT],
  ['action', 'surface', TEXT],
  ['action', 'surface-muted', TEXT],
  ['action', 'action-subtle', TEXT],
  ['action-hover', 'surface', TEXT],
  ['error', 'surface', TEXT],
  ['error', 'surface-muted', TEXT],
  ['error', 'error-surface', TEXT],
  ['success', 'surface', TEXT],
  ['success', 'surface-muted', TEXT],
  ['success', 'success-surface', TEXT],
  ['on-status', 'error', TEXT],
  ['on-status', 'error-hover', TEXT],
  ['on-status', 'success', TEXT],
  ['on-status', 'success-hover', TEXT],
  ['on-status', 'info', TEXT],
  ['info', 'surface', TEXT],
  ['info', 'surface-muted', TEXT],
  ['info', 'info-surface', TEXT],
  ['alert', 'surface', CONTROL],
  ['alert', 'alert-surface', CONTROL],
  ['border', 'surface', CONTROL],
  ['border', 'surface-muted', CONTROL],
  ['border-hover', 'surface', CONTROL],
  ['border-hover', 'surface-muted', CONTROL],
  ['focus', 'surface', CONTROL],
  ['focus', 'surface-muted', CONTROL],
  ['focus', 'action-subtle', CONTROL],
  ['focus', 'error-surface', CONTROL],
  ['focus', 'success-surface', CONTROL],
  ['focus', 'alert-surface', CONTROL],
  ['focus', 'info-surface', CONTROL],
  ...['data-1', 'data-2', 'data-3', 'data-4', 'data-5', 'data-6'].flatMap(
    (color) => [
      [color, 'surface', CONTROL],
      [color, 'surface-muted', CONTROL],
    ],
  ),
]

// WCAG does not require contrast for these.
const EXEMPT = {
  'text-disabled': 'inactive control',
  'surface-disabled': 'inactive control',
  divider: 'decoration',
}

/** The red, green and blue light of a colour, each from 0 to 1. */
function light(hex) {
  const channels = hex.match(/^#(..)(..)(..)$/)?.slice(1)
  if (!channels) throw new Error(`${hex} is not a six-digit hex colour`)
  return channels.map((channel) => {
    const value = parseInt(channel, 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
}

function luminance(hex) {
  const [red, green, blue] = light(hex)
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrast(first, second) {
  const [dark, light] = [luminance(first), luminance(second)].sort(
    (a, b) => a - b,
  )
  return (light + 0.05) / (dark + 0.05)
}

describe('contrast of Role Tokens', () => {
  it('is measured as WCAG defines it', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrast('#5b2a86', '#ffffff')).toBeCloseTo(9.9, 2)
  })

  it('is checked for every colour', () => {
    const checked = PAIRS.flatMap(([foreground, background]) => [
      foreground,
      background,
    ])

    expect([...new Set([...checked, ...Object.keys(EXEMPT)])].sort()).toEqual(
      [...roles.keys()].sort(),
    )
  })

  it.each(PAIRS)('%s on %s is at least %d:1', (foreground, background, min) => {
    expect(
      contrast(roles.get(foreground), roles.get(background)),
    ).toBeGreaterThanOrEqual(min)
  })
})

// How people without one kind of cone see light, from Machado, Oliveira and Fernandes (2009).
const VISION = {
  'full colour vision': [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
}

const times = (matrix, vector) =>
  matrix.map((row) =>
    row.reduce((sum, factor, index) => sum + factor * vector[index], 0),
  )

/** The colour in Oklab, where equal distances look equally different. */
function oklab(rgb) {
  const cones = times(
    [
      [0.4122214708, 0.5363325363, 0.0514459929],
      [0.2119034982, 0.6806995451, 0.1073969566],
      [0.0883024619, 0.2817188376, 0.6299787005],
    ],
    rgb,
  )
  return times(
    [
      [0.2104542553, 0.793617785, -0.0040720468],
      [1.9779984951, -2.428592205, 0.4505937099],
      [0.0259040371, 0.7827717662, -0.808675766],
    ],
    cones.map(Math.cbrt),
  )
}

function difference(first, second, matrix) {
  const [a, b] = [first, second].map((hex) =>
    oklab(
      times(matrix, light(hex)).map((value) => Math.min(1, Math.max(0, value))),
    ),
  )
  return Math.hypot(...a.map((value, index) => value - b[index]))
}

describe('data colours', () => {
  const colors = [...roles.keys()].filter((name) => /^data-/.test(name))
  const pairs = colors.flatMap((first, index) =>
    colors.slice(index + 1).map((second) => [first, second]),
  )

  it('measures the difference between black and white as 1', () => {
    expect(
      difference('#000000', '#ffffff', VISION['full colour vision']),
    ).toBeCloseTo(1, 3)
  })

  // With deuteranopia, the success and error colours, which many people confuse, are 0.07 apart.
  it.each(Object.keys(VISION))('look different with %s', (vision) => {
    expect(pairs).toHaveLength(15)
    for (const [first, second] of pairs) {
      expect(
        difference(roles.get(first), roles.get(second), VISION[vision]),
        `${first} and ${second}`,
      ).toBeGreaterThan(0.12)
    }
  })
})
