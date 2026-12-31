'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/highlight.css'
import '@hieno/tokens/tokens.css'
import type { ComponentProps } from 'react'
import { cx } from '../shared'

/** The width and text size of a highlight. */
export type HnHighlightSize = 'small' | 'medium' | 'large'

export interface HnHighlightProps extends ComponentProps<'figure'> {
  /** The width and text size. */
  size?: HnHighlightSize
}

/** Draws attention to a short text or a quote. It is a `<figure>`. */
export function HnHighlight({
  size = 'medium',
  className,
  ...props
}: HnHighlightProps) {
  return (
    <figure
      {...props}
      data-slot="highlight"
      data-size={size}
      className={cx('hn-highlight', className)}
    />
  )
}

export type HnHighlightTextProps = useRender.ComponentProps<'p'>

/**
 * The text of a highlight. `render={<blockquote />}` makes it a quote, with quotation marks.
 */
export function HnHighlightText({
  className,
  render,
  ref,
  ...props
}: HnHighlightTextProps) {
  return useRender({
    defaultTagName: 'p',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'highlight-text',
      className: cx('hn-highlight-text', className),
    },
  })
}

export type HnHighlightReferenceProps = ComponentProps<'figcaption'>

/** Who said it, or where the text is from. */
export function HnHighlightReference({
  className,
  ...props
}: HnHighlightReferenceProps) {
  return (
    <figcaption
      {...props}
      data-slot="highlight-reference"
      className={cx('hn-highlight-reference', className)}
    />
  )
}
