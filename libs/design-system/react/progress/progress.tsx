import '@hieno/styles/progress.css'
import '@hieno/tokens/tokens.css'
import type { ComponentProps } from 'react'
import { cx } from '../shared'

export interface HnProgressProps extends Omit<
  ComponentProps<'progress'>,
  'max' | 'value'
> {
  /** How much is done. Without it, the bar moves, because nobody knows how much is left. */
  value?: number | null
  /** The value when everything is done. */
  max?: number
}

/** A native progress bar, for work that takes a while and can say how much is done. */
export function HnProgress({
  value,
  max = 100,
  className,
  ...props
}: HnProgressProps) {
  return (
    <progress
      {...props}
      data-slot="progress"
      className={cx('hn-progress', className)}
      // The app can divide by zero, and a bar without a number is a bar that moves.
      max={Number.isFinite(max) ? max : 100}
      value={Number.isFinite(value) ? (value as number) : undefined}
    />
  )
}
