'use client'
import { Toggle } from '@base-ui/react/toggle'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/bubble.css'
import '@hieno/styles/surface.css'
import '@hieno/tokens/tokens.css'
import type { ComponentProps } from 'react'
import { type PartProps, cx } from '../shared'

/** The background of a bubble. */
export type HnBubbleVariant = 'plain' | 'primary' | 'secondary' | 'tertiary'

export interface HnBubbleProps extends useRender.ComponentProps<'div'> {
  /** The background. The text, links and buttons inside follow it. */
  variant?: HnBubbleVariant
}

/** The background of a short message, as wide as its content. */
export function HnBubble({
  variant = 'tertiary',
  className,
  render,
  ref,
  ...props
}: HnBubbleProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'bubble',
      'data-variant': variant,
      className: cx('hn-bubble hn-surface', className),
    },
  })
}

export type HnBubbleReactionsProps = ComponentProps<'div'>

/**
 * The reactions to a message, at the lower edge of its bubble. It is the last element inside the
 * bubble. Give it an `aria-label`, such as "Reactions".
 */
export function HnBubbleReactions({
  className,
  ...props
}: HnBubbleReactionsProps) {
  return (
    <div
      role="group"
      {...props}
      data-slot="bubble-reactions"
      // It has a surface of its own, on which the colours of the page are back.
      data-variant="plain"
      className={cx('hn-bubble-reactions hn-surface', className)}
    />
  )
}

export interface HnBubbleReactionProps extends Omit<
  PartProps<Toggle.Props<string>>,
  'defaultPressed' | 'onPressedChange' | 'pressed'
> {
  /** Whether people reacted in this way, when the app decides. */
  pressed?: boolean
  /** Whether people reacted in this way at first, when the app does not decide. */
  defaultPressed?: boolean
  /** Runs when people press it. */
  onPressedChange?: Toggle.Props<string>['onPressedChange']
}

/** One reaction, which people press to add their own and press again to take it back. */
export function HnBubbleReaction({
  className,
  ...props
}: HnBubbleReactionProps) {
  return (
    <Toggle
      {...props}
      data-slot="bubble-reaction"
      className={cx('hn-bubble-reaction', className)}
    />
  )
}
