import '@hieno/styles/skeleton.css'
import '@hieno/tokens/tokens.css'
import type { ComponentProps } from 'react'
import { cx } from '../shared'

/** What a skeleton stands in for. */
export type HnSkeletonShape = 'text' | 'rectangle' | 'circle'

export interface HnSkeletonProps extends ComponentProps<'span'> {
  /** The shape: a line of text, an image or another area, or an avatar. */
  shape?: HnSkeletonShape
}

/**
 * Takes the place of content that is still loading, so that the page does not jump. Give it
 * the size of the content with a class.
 */
export function HnSkeleton({
  shape = 'text',
  className,
  ...props
}: HnSkeletonProps) {
  return (
    <span
      {...props}
      data-slot="skeleton"
      data-shape={shape}
      className={cx('hn-skeleton', className)}
      aria-hidden="true"
    />
  )
}
