'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/button.css'
import '@hieno/tokens/tokens.css'
import type { MouseEvent, ReactNode } from 'react'
import { cx, flag } from '../shared'

/** The emphasis or meaning of a button. */
export type HnButtonVariant =
  'primary' | 'secondary' | 'supplementary' | 'clear' | 'success' | 'danger'

/** The size of a button. */
export type HnButtonSize = 'medium' | 'small'

export interface HnButtonProps extends useRender.ComponentProps<'button'> {
  /** The emphasis or meaning. */
  variant?: HnButtonVariant
  /** The size. */
  size?: HnButtonSize
  /** Whether the button fills the width of its container. */
  fullWidth?: boolean
  /** A decorative icon before the label. */
  iconStart?: ReactNode
  /** A decorative icon after the label. */
  iconEnd?: ReactNode
}

/**
 * A native button with the Hieno appearance. `render={<a href="…" />}` makes it a link that
 * looks like a button.
 */
export function HnButton({
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
  iconStart,
  iconEnd,
  disabled,
  className,
  children,
  render,
  ref,
  ...props
}: HnButtonProps) {
  // A button has a native disabled state, and a link does not.
  const isButton =
    !render ||
    (typeof render === 'object' &&
      (typeof render.type !== 'string' || render.type === 'button'))
  const nativeProps = isButton
    ? // Base UI would add type="button". Hieno keeps the native default.
      { disabled, type: props.type ?? 'submit' }
    : disabled && {
        'aria-disabled': true,
        tabIndex: -1,
        onClick: (event: MouseEvent) => event.preventDefault(),
      }

  return useRender({
    defaultTagName: 'button',
    render,
    ref,
    props: {
      ...props,
      ...nativeProps,
      'data-slot': 'button',
      'data-variant': variant,
      'data-size': size,
      'data-full-width': flag(fullWidth),
      className: cx('hn-button', className),
      children: (
        <>
          {iconStart != null && (
            <span className="hn-button-icon" aria-hidden="true">
              {iconStart}
            </span>
          )}
          <span className="hn-button-label">{children}</span>
          {iconEnd != null && (
            <span className="hn-button-icon" aria-hidden="true">
              {iconEnd}
            </span>
          )}
        </>
      ),
    },
  })
}
