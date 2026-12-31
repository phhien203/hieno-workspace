'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/aspect-ratio.css'
import '@hieno/tokens/tokens.css'
import { cx } from '../shared'

/** What happens to an image or video with another ratio. */
export type HnAspectRatioFit = 'cover' | 'contain'

export interface HnAspectRatioProps extends useRender.ComponentProps<'div'> {
  /** The width divided by the height, as a number or as in CSS, such as `4 / 3`. */
  ratio?: number | string
  /** Whether an image or video fills the area and loses its edges, or fits inside it. */
  fit?: HnAspectRatioFit
}

/**
 * Keeps the ratio between the width and the height of the image, video or other element
 * inside it. The space is there before the content has loaded, so the page does not jump.
 */
export function HnAspectRatio({
  ratio = '16 / 9',
  fit = 'cover',
  className,
  style,
  render,
  ref,
  ...props
}: HnAspectRatioProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'aspect-ratio',
      'data-fit': fit,
      className: cx('hn-aspect-ratio', className),
      // A string, because React adds "px" to some numbers.
      style: { ...style, '--hn-aspect-ratio': String(ratio) },
    },
  })
}
