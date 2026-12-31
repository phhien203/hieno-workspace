'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/separator.css'
import '@hieno/tokens/tokens.css'
import { cx } from '../shared'

/** The direction of a separator. */
export type HnSeparatorOrientation = 'horizontal' | 'vertical'

export interface HnSeparatorProps extends useRender.ComponentProps<'hr'> {
  /** The direction of the line. */
  orientation?: HnSeparatorOrientation
  /** Whether the line has no meaning, so that screen readers skip it. */
  decorative?: boolean
}

/**
 * A thin line between content. Screen readers skip it, unless `decorative` is false.
 * `render={<span />}` makes it fit in a text.
 */
export function HnSeparator({
  orientation = 'horizontal',
  decorative = true,
  className,
  render,
  ref,
  ...props
}: HnSeparatorProps) {
  return useRender({
    defaultTagName: 'hr',
    render,
    ref,
    props: {
      ...props,
      role: decorative ? 'none' : 'separator',
      // A separator is horizontal when it does not say otherwise.
      'aria-orientation':
        !decorative && orientation === 'vertical' ? 'vertical' : undefined,
      'data-slot': 'separator',
      'data-orientation': orientation,
      className: cx('hn-separator', className),
    },
  })
}
