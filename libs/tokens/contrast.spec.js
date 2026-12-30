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
]

// WCAG does not require contrast for these.
const EXEMPT = {
  'text-disabled': 'inactive control',
  'surface-disabled': 'inactive control',
  divider: 'decoration',
}

function luminance(hex) {
  const channels = hex.match(/^#(..)(..)(..)$/)?.slice(1)
  if (!channels) throw new Error(`${hex} is not a six-digit hex colour`)
  const [red, green, blue] = channels.map((channel) => {
    const value = parseInt(channel, 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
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
