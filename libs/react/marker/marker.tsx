'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/marker.css'
import '@hieno/tokens/tokens.css'
import type { ReactElement } from 'react'
import { cx, flag } from '../shared'

export interface HnMarkerProps extends useRender.ComponentProps<'p'> {
  /** Whether lines at both sides separate what is above from what is below. */
  line?: boolean
  /** A decorative icon before the text, which takes a `className`, such as an `<svg>`. */
  icon?: ReactElement
}

/** A short text between the messages of a conversation, such as a date or "Ada joined". */
export function HnMarker({
  line = false,
  icon,
  className,
  children,
  render,
  ref,
  ...props
}: HnMarkerProps) {
  const iconElement = useRender({
    enabled: icon !== undefined,
    render: icon,
    props: { className: 'hn-marker-icon', 'aria-hidden': true },
  })
  return useRender({
    defaultTagName: 'p',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'marker',
      'data-line': flag(line),
      className: cx('hn-marker', className),
      children: (
        <>
          {iconElement}
          <span className="hn-marker-text">{children}</span>
        </>
      ),
    },
  })
}
