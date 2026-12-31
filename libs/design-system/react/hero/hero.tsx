'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/surface.css'
import '@hieno/styles/hero.css'
import '@hieno/tokens/tokens.css'
import type { ReactNode } from 'react'
import { cx, flag } from '../shared'

/** Where the image is. A hero without an image has the layout `text`. */
export type HnHeroLayout =
  'text' | 'image-start' | 'image-end' | 'image-bottom' | 'background'

/** The background of a hero. */
export type HnHeroVariant = 'plain' | 'primary' | 'secondary' | 'tertiary'

export interface HnHeroProps extends useRender.ComponentProps<'div'> {
  /** Where the image is. */
  layout?: HnHeroLayout
  /** The background. The text, links and buttons inside follow it. */
  variant?: HnHeroVariant
  /** Whether the text is in the middle. Use it only without an image. */
  centered?: boolean
  /** An `<img>` or `<picture>`. */
  image?: ReactNode
  /** A small text below the hero, such as the name of the photographer. */
  information?: ReactNode
}

/** Introduces a page or a service, at the start of the page. */
export function HnHero({
  layout = 'text',
  variant = 'plain',
  centered = false,
  image,
  information,
  className,
  children,
  render,
  ref,
  ...props
}: HnHeroProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'hero',
      'data-layout': layout,
      'data-variant': variant,
      'data-centered': flag(centered),
      className: cx('hn-hero hn-surface', className),
      children: (
        <>
          <div className="hn-hero-main">
            <div className="hn-hero-content">{children}</div>
            {/* The styles hide it while it is empty. */}
            <div className="hn-hero-image">{image}</div>
          </div>
          <div className="hn-hero-information">{information}</div>
        </>
      ),
    },
  })
}

export type HnHeroTitleProps = useRender.ComponentProps<'h1'>

/**
 * The title of a hero. It is the `<h1>` of the page, unless `render` chooses another element.
 */
export function HnHeroTitle({
  className,
  render,
  ref,
  ...props
}: HnHeroTitleProps) {
  return useRender({
    defaultTagName: 'h1',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'hero-title',
      className: cx('hn-hero-title', className),
    },
  })
}

export type HnHeroTextProps = useRender.ComponentProps<'p'>

/** A short text below the title. */
export function HnHeroText({
  className,
  render,
  ref,
  ...props
}: HnHeroTextProps) {
  return useRender({
    defaultTagName: 'p',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'hero-text',
      className: cx('hn-hero-text', className),
    },
  })
}
