'use client'
import { Toggle } from '@base-ui/react/toggle'
import '@hieno/styles/toggle.css'
import '@hieno/tokens/tokens.css'
import type { ReactNode } from 'react'
import { type PartProps, cx } from '../shared'

export interface HnToggleProps extends Omit<
  PartProps<Toggle.Props<string>>,
  'form' | 'nativeButton' | 'type' | 'value'
> {
  /** A decorative icon before the text. */
  iconStart?: ReactNode
}

/** A button that stays pressed until people press it again. */
export function HnToggle({
  iconStart,
  className,
  children,
  ...props
}: HnToggleProps) {
  return (
    <Toggle
      data-slot="toggle"
      {...props}
      className={cx('hn-toggle', className)}
    >
      {iconStart != null && (
        <span className="hn-toggle-icon" aria-hidden="true">
          {iconStart}
        </span>
      )}
      {children}
    </Toggle>
  )
}
