'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/container.css'
import '@hieno/tokens/tokens.css'
import { cx } from '../shared'

export type HnContainerProps = useRender.ComponentProps<'div'>

/**
 * Gives content the width and margins of a page. `render` chooses another element, such as
 * `<main />`.
 */
export function HnContainer({
  className,
  render,
  ref,
  ...props
}: HnContainerProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'container',
      className: cx('hn-container', className),
    },
  })
}
