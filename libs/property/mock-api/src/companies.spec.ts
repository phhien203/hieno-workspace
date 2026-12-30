import { describe, expect, it } from 'vitest'
import { TENANTS } from './companies'

function luminance(hex: string): number {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

// The design system tests its own brand. These are the pairs that a company changes.
describe.each(TENANTS)('the brand of $name', ({ brand }) => {
  it.each([
    ['the colour on white', brand.color, '#ffffff'],
    ['the colour on a muted surface', brand.color, '#f2f2f2'],
    ['the colour on its light step', brand.color, brand.colorLight],
    ['the dark step on white', brand.colorDark, '#ffffff'],
    ['text on the light step', '#1a1a1a', brand.colorLight],
  ])('has enough contrast for text: %s', (_, foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5)
  })
})
