'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/typography.css'
import '@hieno/tokens/tokens.css'
import { cx, flag } from '../shared'

/** The size of a heading. */
export type HnHeadingSize = 'xl' | 'l' | 'm' | 's' | 'xs'

/** The size of a text. */
export type HnTextSize = 'small' | 'medium' | 'large'

export interface HnHeadingProps extends useRender.ComponentProps<'h2'> {
  /** The size. Without it, `<h1>` is `xl`, `<h2>` is `l`, and so on until `<h5>`. */
  size?: HnHeadingSize
}

/**
 * A heading. It is an `<h2>`, and `render={<h1 />}` gives it another level. The size follows the
 * element.
 */
export function HnHeading({
  size,
  className,
  render,
  ref,
  ...props
}: HnHeadingProps) {
  return useRender({
    defaultTagName: 'h2',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'heading',
      'data-size': size,
      className: cx('hn-heading', className),
    },
  })
}

export interface HnTextProps extends useRender.ComponentProps<'p'> {
  /** The size. Use `large` for an introduction, and `small` for a caption. */
  size?: HnTextSize
  /** Whether the text is less important than the text around it. */
  muted?: boolean
}

/** A text outside a component. It is a `<p>`, and `render` makes it another element. */
export function HnText({
  size = 'medium',
  muted = false,
  className,
  render,
  ref,
  ...props
}: HnTextProps) {
  return useRender({
    defaultTagName: 'p',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'text',
      'data-size': size,
      'data-muted': flag(muted),
      className: cx('hn-text', className),
    },
  })
}

export type HnProseProps = useRender.ComponentProps<'div'>

/**
 * Holds a longer text, such as an article, and gives the native elements inside it their
 * appearance. Elements with a class keep their own.
 */
export function HnProse({ className, render, ref, ...props }: HnProseProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'prose',
      className: cx('hn-prose', className),
    },
  })
}
