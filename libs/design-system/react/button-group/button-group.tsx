'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/button-group.css'
import '@hieno/tokens/tokens.css'
import { cx } from '../shared'

/** The direction of a button group. */
export type HnButtonGroupOrientation = 'horizontal' | 'vertical'

export interface HnButtonGroupProps extends useRender.ComponentProps<'div'> {
  /** Whether the buttons are next to each other or below each other. */
  orientation?: HnButtonGroupOrientation
}

/**
 * Joins buttons that belong together. Give it an `aria-label` that says what they are for.
 */
export function HnButtonGroup({
  orientation = 'horizontal',
  className,
  render,
  ref,
  ...props
}: HnButtonGroupProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    ref,
    props: {
      role: 'group',
      ...props,
      'data-slot': 'button-group',
      'data-orientation': orientation,
      className: cx('hn-button-group', className),
    },
  })
}
