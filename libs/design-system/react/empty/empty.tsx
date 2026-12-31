'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/empty.css'
import '@hieno/tokens/tokens.css'
import type { ComponentProps, ReactElement } from 'react'
import { cx, flag } from '../shared'

export interface HnEmptyProps extends useRender.ComponentProps<'div'> {
  /** Whether a line shows the area that the content will fill. */
  border?: boolean
}

/** Explains why there is nothing to see, and what people can do about it. */
export function HnEmpty({
  border = false,
  className,
  render,
  ref,
  ...props
}: HnEmptyProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'empty',
      'data-border': flag(border),
      className: cx('hn-empty', className),
    },
  })
}

export interface HnEmptyIconProps extends Omit<
  ComponentProps<'span'>,
  'children'
> {
  /** One element, which gets the class and the other props. */
  children: ReactElement
}

/** Makes the icon inside it the decorative icon above the heading. It adds no element. */
export function HnEmptyIcon({
  className,
  children,
  ref,
  ...props
}: HnEmptyIconProps) {
  return useRender({
    render: children,
    ref,
    props: {
      ...props,
      'aria-hidden': true,
      'data-slot': 'empty-icon',
      className: cx('hn-empty-icon', className),
    },
  })
}

export type HnEmptyHeadingProps = useRender.ComponentProps<'h2'>

/** The heading. `render` chooses the level that fits the page, such as `<h3 />`. */
export function HnEmptyHeading({
  className,
  render,
  ref,
  ...props
}: HnEmptyHeadingProps) {
  return useRender({
    defaultTagName: 'h2',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'empty-heading',
      className: cx('hn-empty-heading', className),
    },
  })
}

export type HnEmptyActionsProps = useRender.ComponentProps<'div'>

/** Holds the buttons or links at the end. */
export function HnEmptyActions({
  className,
  render,
  ref,
  ...props
}: HnEmptyActionsProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'empty-actions',
      className: cx('hn-empty-actions', className),
    },
  })
}
