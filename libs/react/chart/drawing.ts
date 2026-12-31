import type { HnChartSeries, HnChartType } from './chart'
import { createScale, round } from './scale'

/** How many colours, patterns and shapes there are. */
const STYLES = 6
/** How much of a category its bars fill. The rest is the space between categories. */
const FILLED = 0.8

/** The points of the lines, with the centre at 0. Each series has another shape. */
const SHAPES = [
  'M-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0z',
  'M-5-5h10v10h-10z',
  'M0-6 6 5h-12z',
  'M0-7 7 0 0 7-7 0z',
  'M0 6-6-5h12z',
  'M-6-2h4v-4h4v4h4v4h-4v4h-4v-4h-4z',
]

/** The lines on top of the bars, in a square of 8 by 8. The bars of the first series have none. */
export const PATTERNS = [
  'M-2 2 2-2M0 8 8 0M6 10l4-4',
  'M2 2h2v2h-2zM6 6h2v2h-2z',
  'M0 4h8',
  'M4 0v8',
  'M0 0 8 8M0 8 8 0',
]

const percent = (value: number) => `${round(value)}%`

/** The number, or `null` if there is none. */
export function toNumber(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

/**
 * Where everything in a chart is. All places are percentages, so the server can draw the chart
 * without knowing its size.
 */
export function createDrawing(
  type: HnChartType,
  categories: readonly string[],
  allSeries: readonly HnChartSeries[],
) {
  // A value without a category has no place.
  const series = allSeries.map(({ label, values }) => ({
    label,
    values: categories.map((_, index) => toNumber(values[index])),
  }))
  const numbers = series
    .flatMap(({ values }) => values)
    .filter((value) => value !== null)
  const scale = createScale(numbers, type === 'bar')
  const band = 100 / categories.length
  const bar = (band * FILLED) / series.length
  const zero = scale.fromTop(0)

  return {
    ticks: scale.ticks.map((value) => ({
      value,
      fromTop: percent(scale.fromTop(value)),
    })),
    bands: categories.map((_, index) => ({
      x: percent(index * band),
      width: percent(band),
    })),
    series: series.map(({ label, values }, seriesIndex) => {
      const style = seriesIndex % STYLES
      const points = values.map((value, index) =>
        value === null
          ? null
          : {
              x: percent((index + 0.5) * band),
              y: percent(scale.fromTop(value)),
            },
      )
      return {
        label,
        style: style + 1,
        shape: SHAPES[style],
        bars: values.flatMap((value, index) => {
          if (value === null) return []
          const top = scale.fromTop(value)
          const start = (index + (1 - FILLED) / 2) * band
          return {
            x: percent(start + seriesIndex * bar),
            y: percent(Math.min(top, zero)),
            width: percent(bar),
            height: percent(Math.abs(top - zero)),
          }
        }),
        points: points.filter((point) => point !== null),
        lines: points.flatMap((to, index) => {
          const from = points[index - 1]
          return from && to ? [{ from, to }] : []
        }),
      }
    }),
  }
}
