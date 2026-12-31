'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/link.css'
import '@hieno/tokens/tokens.css'
import type { ReactNode } from 'react'
import { cx, flag } from '../shared'
import { type HnLinkBaseProps, LinkHint, useLinkBase } from './link-base'

/** The size of the text of a link. */
export type HnLinkSize = 'small' | 'medium' | 'large'

export interface HnLinkProps extends HnLinkBaseProps {
  /** The size. Without it, the link is as large as the text around it. */
  size?: HnLinkSize
  /** Whether the link has another colour after people followed it. */
  visited?: boolean
  /** A decorative icon before the text. */
  iconStart?: ReactNode
  /** A decorative icon after the text. */
  iconEnd?: ReactNode
}

/**
 * A native link with the Hieno appearance. `render={<Link to="…" />}` makes it the link of a
 * router. Use `HnButton` for a link that looks like a button.
 */
export function HnLink({
  size,
  visited = true,
  iconStart,
  iconEnd,
  external,
  target,
  texts,
  className,
  children,
  render,
  ref,
  ...props
}: HnLinkProps) {
  const { attributes, newTabText, externalText } = useLinkBase({
    external,
    target,
    texts,
  })

  return useRender({
    defaultTagName: 'a',
    render,
    ref,
    props: {
      ...props,
      ...attributes,
      'data-slot': 'link',
      'data-size': size,
      'data-visited': flag(visited),
      className: cx('hn-link', className),
      // Both icons are always there, because the styles look at the first and the last element.
      children: (
        <>
          <span className="hn-link-icon" aria-hidden="true">
            {iconStart}
          </span>
          {children}
          {newTabText && ` (${newTabText})`}
          <LinkHint texts={[externalText]} />
          <span className="hn-link-icon" aria-hidden="true">
            {iconEnd}
          </span>
        </>
      ),
    },
  })
}
