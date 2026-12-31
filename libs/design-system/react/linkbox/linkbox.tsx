'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/linkbox.css'
import '@hieno/tokens/tokens.css'
import type { ComponentProps } from 'react'
import { type HnLinkBaseProps, LinkHint, useLinkBase } from '../link/link-base'
import { cx, flag } from '../shared'

/** The size of the heading and the space of a linkbox. */
export type HnLinkboxSize = 'small' | 'medium' | 'large'

export interface HnLinkboxProps extends ComponentProps<'div'> {
  /** The size of the heading and the space around the content. */
  size?: HnLinkboxSize
  /** Whether the box has a visible edge. */
  border?: boolean
  /** Whether the box has no background, and no space at the sides. */
  transparent?: boolean
}

/** A box that people can press as a whole to follow the one link inside it. */
export function HnLinkbox({
  size = 'medium',
  border = false,
  transparent = false,
  className,
  ...props
}: HnLinkboxProps) {
  return (
    <div
      {...props}
      data-slot="linkbox"
      data-size={size}
      data-border={flag(border)}
      data-transparent={flag(transparent)}
      className={cx('hn-linkbox', className)}
    />
  )
}

export type HnLinkboxHeadingProps = useRender.ComponentProps<'h2'>

/** The heading of a linkbox. Choose the level that fits the page with `render={<h3 />}`. */
export function HnLinkboxHeading({
  className,
  render,
  ref,
  ...props
}: HnLinkboxHeadingProps) {
  return useRender({
    defaultTagName: 'h2',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'linkbox-heading',
      className: cx('hn-linkbox-heading', className),
    },
  })
}

export type HnLinkboxLinkProps = HnLinkBaseProps

/**
 * The link of a linkbox, inside its heading. It covers the whole box. `render` makes it the
 * link of a router.
 */
export function HnLinkboxLink({
  external,
  target,
  texts,
  className,
  children,
  render,
  ref,
  ...props
}: HnLinkboxLinkProps) {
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
      'data-slot': 'linkbox-link',
      className: cx('hn-linkbox-link', className),
      children: (
        <>
          {children}
          <LinkHint texts={[newTabText, externalText]} />
        </>
      ),
    },
  })
}
