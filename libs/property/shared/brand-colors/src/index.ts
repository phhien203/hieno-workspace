/** The colour of a brand, and the steps that the design system needs. */
export interface BrandSteps {
  readonly color: string
  readonly colorDark: string
  readonly colorMediumLight: string
  readonly colorLight: string
}

type Rgb = readonly [number, number, number]

const BLACK: Rgb = [0, 0, 0]
const WHITE: Rgb = [255, 255, 255]
const SURFACES = ['#ffffff', '#f2f2f2']

/** What WCAG AA asks for text. */
export const MIN_CONTRAST = 4.5

/** Gives `#0b5c4a` for `0B5C4A`, or undefined when it is not a colour. */
export function parseColor(text: string): string | undefined {
  const digits = /^\s*#?([0-9a-f]{6})\s*$/i.exec(text)?.[1]
  return digits && `#${digits.toLowerCase()}`
}

/** Takes a colour in the form that `parseColor` gives, like the functions below. */
export function brandSteps(color: string): BrandSteps {
  return {
    color,
    colorDark: mix(color, BLACK, 0.4),
    colorMediumLight: mix(color, WHITE, 0.7),
    colorLight: mix(color, WHITE, 0.9),
  }
}

/** The contrast where the colour is hardest to read. It is text, and the background of text. */
export function brandContrast(color: string): number {
  return Math.min(
    ...[...SURFACES, brandSteps(color).colorLight].map((surface) =>
      contrast(color, surface),
    ),
  )
}

export function isReadable(color: string): boolean {
  return brandContrast(color) >= MIN_CONTRAST
}

/** The same colour, only as much darker as people need to read it. */
export function nearestReadable(color: string): string {
  for (let part = 0; part < 1; part += 0.01) {
    const darker = mix(color, BLACK, part)
    if (isReadable(darker)) return darker
  }
  return '#000000'
}

/** The contrast of WCAG, from 1 to 21. */
export function contrast(a: string, b: string): number {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (light + 0.05) / (dark + 0.05)
}

function toRgb(color: string): Rgb {
  const channel = (start: number) => parseInt(color.slice(start, start + 2), 16)
  return [channel(1), channel(3), channel(5)]
}

function mix(color: string, other: Rgb, part: number): string {
  return `#${toRgb(color)
    .map((channel, index) =>
      Math.round(channel + (other[index] - channel) * part)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`
}

function luminance(color: string): number {
  const [red, green, blue] = toRgb(color).map((channel) => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}
