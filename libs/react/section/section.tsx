'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/container.css'
import '@hieno/styles/section.css'
import '@hieno/styles/surface.css'
import '@hieno/tokens/tokens.css'
import { cx } from '../shared'

/** The background of a section. */
export type HnSectionVariant = 'plain' | 'primary' | 'secondary' | 'tertiary'

export interface HnSectionProps extends useRender.ComponentProps<'div'> {
  /** The background. The text, links and buttons inside follow it. */
  variant?: HnSectionVariant
}

/**
 * A part of a page with its own background. The background fills the width, and the content has
 * the width of a container. `render={<section />}` makes it a part that people can jump to.
 */
export function HnSection({
  variant = 'plain',
  className,
  children,
  render,
  ref,
  ...props
}: HnSectionProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'section',
      'data-variant': variant,
      className: cx('hn-section hn-surface', className),
      children: (
        <div className="hn-section-content hn-container">{children}</div>
      ),
    },
  })
}
