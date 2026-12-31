'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/tag.css'
import '@hieno/tokens/tokens.css'
import type { ReactNode } from 'react'
import { cx, flag } from '../shared'

/** The size of a tag. */
export type HnTagSize = 'small' | 'large'

export interface HnTagProps extends useRender.ComponentProps<'span'> {
  /** The size. */
  size?: HnTagSize
  /**
   * Shows a cross, on a `<button>` that removes the tag. Give the button an `aria-label` that
   * says so, such as "Remove Music".
   */
  removable?: boolean
  /** A decorative icon before the text. */
  iconStart?: ReactNode
  /** A decorative icon after the text. */
  iconEnd?: ReactNode
}

/**
 * A keyword or category. By itself it only informs. With `render={<a href="…" />}` it goes
 * somewhere, and with `render={<button type="button" />}` it does something.
 */
export function HnTag({
  size = 'small',
  removable = false,
  iconStart,
  iconEnd,
  className,
  children,
  render,
  ref,
  ...props
}: HnTagProps) {
  return useRender({
    defaultTagName: 'span',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'tag',
      'data-size': size,
      'data-removable': flag(removable),
      className: cx('hn-tag', className),
      children: (
        <>
          {iconStart != null && (
            <span className="hn-tag-icon" aria-hidden="true">
              {iconStart}
            </span>
          )}
          <span className="hn-tag-label">{children}</span>
          {iconEnd != null && (
            <span className="hn-tag-icon" aria-hidden="true">
              {iconEnd}
            </span>
          )}
        </>
      ),
    },
  })
}
