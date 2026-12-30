import { describe, expect, it } from 'vitest'
import {
  brandContrast,
  brandSteps,
  contrast,
  isReadable,
  nearestReadable,
  parseColor,
} from './index'

describe('parseColor', () => {
  it.each([
    ['#0b5c4a', '#0b5c4a'],
    [' 0B5C4A ', '#0b5c4a'],
    ['#fff', undefined],
    ['green', undefined],
    ['#0b5c4a;', undefined],
    ['', undefined],
  ])('gives for "%s" %s', (text, color) => {
    expect(parseColor(text)).toBe(color)
  })
})

it('knows the contrast of WCAG', () => {
  expect(contrast('#000000', '#ffffff')).toBe(21)
  // The lightest grey that WCAG accepts on white.
  expect(contrast('#767676', '#ffffff')).toBeCloseTo(4.54, 2)
  expect(contrast('#ffffff', '#767676')).toBeCloseTo(4.54, 2)
})

it('refuses a colour that is only readable on white', () => {
  expect(isReadable('#767676')).toBe(false)
  expect(isReadable('#0b5c4a')).toBe(true)
})

// Every hue, from dark to bright.
const COLORS = ['00', '55', 'aa', 'ff'].flatMap((red, _, steps) =>
  steps.flatMap((green) => steps.map((blue) => `#${red}${green}${blue}`)),
)

describe.each(COLORS)('the nearest colour to %s', (color) => {
  const nearest = nearestReadable(color)

  it('is readable, and the same when it already was', () => {
    expect(brandContrast(nearest)).toBeGreaterThanOrEqual(4.5)
    if (isReadable(color)) expect(nearest).toBe(color)
  })

  it('has steps with enough contrast', () => {
    const { colorDark, colorLight } = brandSteps(nearest)
    expect(contrast(colorDark, '#ffffff')).toBeGreaterThanOrEqual(4.5)
    expect(contrast('#1a1a1a', colorLight)).toBeGreaterThanOrEqual(4.5)
  })
})
