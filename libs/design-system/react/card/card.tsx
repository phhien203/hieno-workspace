'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/surface.css'
import '@hieno/styles/card.css'
import '@hieno/tokens/tokens.css'
import { cx, flag } from '../shared'

/** The background of a card. */
export type HnCardVariant = 'plain' | 'primary' | 'secondary' | 'tertiary'

export interface HnCardProps extends useRender.ComponentProps<'div'> {
  /** The background. The text, links and buttons inside follow it. */
  variant?: HnCardVariant
  /** Whether the card has a visible edge. */
  border?: boolean
  /** Whether the card has a shadow. */
  raised?: boolean
}

/**
 * Holds content about one subject. `render` chooses another element, such as `<article />`.
 */
export function HnCard({
  variant = 'plain',
  border = false,
  raised = false,
  className,
  render,
  ref,
  ...props
}: HnCardProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'card',
      'data-variant': variant,
      'data-border': flag(border),
      'data-raised': flag(raised),
      className: cx('hn-card hn-surface', className),
    },
  })
}

export type HnCardHeadingProps = useRender.ComponentProps<'h3'>

/**
 * The heading of a card. `render` chooses the level that fits the page, such as `<h2 />`.
 */
export function HnCardHeading({
  className,
  render,
  ref,
  ...props
}: HnCardHeadingProps) {
  return useRender({
    defaultTagName: 'h3',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'card-heading',
      className: cx('hn-card-heading', className),
    },
  })
}

export type HnCardActionsProps = useRender.ComponentProps<'div'>

/** Holds the buttons or links at the end of a card. */
export function HnCardActions({
  className,
  render,
  ref,
  ...props
}: HnCardActionsProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'card-actions',
      className: cx('hn-card-actions', className),
    },
  })
}
