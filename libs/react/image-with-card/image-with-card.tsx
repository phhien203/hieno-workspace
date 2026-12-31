'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/image-with-card.css'
import '@hieno/tokens/tokens.css'
import { cx } from '../shared'

/** Where the card is: inside the image, partly over its edge, or next to it. */
export type HnImageWithCardLayout = 'inside' | 'overlap' | 'split'

/** The side of the card, in the direction of the text. */
export type HnImageWithCardSide = 'start' | 'end'

export interface HnImageWithCardProps extends useRender.ComponentProps<'div'> {
  /** Where the card is. */
  layout?: HnImageWithCardLayout
  /** The side of the card. */
  side?: HnImageWithCardSide
}

/**
 * Places an `HnCard` on or next to an `<img>` or `<picture>`. On a small screen the card
 * starts on the lower edge of the image, or is below it with the layout `split`.
 */
export function HnImageWithCard({
  layout = 'inside',
  side = 'start',
  className,
  render,
  ref,
  ...props
}: HnImageWithCardProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'image-with-card',
      'data-layout': layout,
      'data-side': side,
      className: cx('hn-image-with-card', className),
    },
  })
}
