/** The values of an axis: round numbers with equal steps, from the lowest to the highest. */
export interface Scale {
  readonly ticks: readonly number[]
  /** How far a value is from the top, in percent of the height. */
  readonly fromTop: (value: number) => number
}

const STEPS = [1, 2, 5, 10]
/** The largest number of steps on an axis. */
const MOST_STEPS = 5

/** Removes what is left over from calculating with fractions, such as 0.30000000000000004. */
export const round = (value: number) => Number(value.toPrecision(15))

export function createScale(
  values: readonly number[],
  startsAtZero: boolean,
): Scale {
  const all = startsAtZero || values.length === 0 ? [0, ...values] : values
  let low = Math.min(...all)
  let high = Math.max(...all)
  const size = Math.max(Math.abs(low), Math.abs(high))
  if (high - low <= size * 1e-12) {
    // One value is in the middle. Without any value, or with only zero, the axis goes to 1.
    const space = Math.max(1, size / 10)
    if (low !== 0) low -= space
    high += space
  }

  const power = 10 ** Math.floor(Math.log10((high - low) / MOST_STEPS))
  const steps = STEPS.map((step) => round(step * power))
  // Whole numbers, such as people, have no fractions on the axis.
  const smallest = values.every(Number.isInteger) ? 1 : 0
  const step =
    steps.find(
      (step) => step >= smallest && step * MOST_STEPS >= round(high - low),
    ) ?? Math.max(1, ...steps)

  const first = Math.floor(round(low / step))
  const last = Math.ceil(round(high / step))
  const ticks = Array.from({ length: last - first + 1 }, (_, index) =>
    round((first + index) * step),
  )
  return {
    ticks,
    fromTop: (value) =>
      round(((last * step - value) / ((last - first) * step)) * 100),
  }
}
