'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/status-label.css'
import '@hieno/tokens/tokens.css'
import type { ReactNode } from 'react'
import { cx } from '../shared'

/** The meaning of a status. */
export type HnStatusLabelVariant =
  'neutral' | 'info' | 'success' | 'alert' | 'error'

export interface HnStatusLabelProps extends useRender.ComponentProps<'span'> {
  /** The meaning. It changes only the colours, so the text has to say it too. */
  variant?: HnStatusLabelVariant
  /** A decorative icon before the text. */
  iconStart?: ReactNode
}

/** Shows the status of something in one or two words. */
export function HnStatusLabel({
  variant = 'neutral',
  iconStart,
  className,
  children,
  render,
  ref,
  ...props
}: HnStatusLabelProps) {
  return useRender({
    defaultTagName: 'span',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'status-label',
      'data-variant': variant,
      className: cx('hn-status-label', className),
      children: (
        <>
          {iconStart != null && (
            <span className="hn-status-label-icon" aria-hidden="true">
              {iconStart}
            </span>
          )}
          <span>{children}</span>
        </>
      ),
    },
  })
}
