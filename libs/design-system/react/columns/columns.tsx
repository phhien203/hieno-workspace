'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/columns.css'
import '@hieno/tokens/tokens.css'
import { cx } from '../shared'

export type HnColumnsProps = useRender.ComponentProps<'div'>

/**
 * Places its children in two columns, or below each other on a small screen. `render` chooses
 * another element, such as `<ul />`.
 */
export function HnColumns({
  className,
  render,
  ref,
  ...props
}: HnColumnsProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'columns',
      className: cx('hn-columns', className),
    },
  })
}
