'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/item.css'
import '@hieno/tokens/tokens.css'
import type { ComponentProps, ReactElement } from 'react'
import { cx, flag } from '../shared'

export interface HnItemProps extends useRender.ComponentProps<'div'> {
  /** Whether the item has a visible edge. In an `HnItemGroup`, lines separate the items. */
  border?: boolean
}

/**
 * One thing in a list, such as a loan or a file, in a row with an image and buttons.
 * `render={<li />}` puts it in a group, and with `render={<a href="…" />}` all of it is a link.
 */
export function HnItem({
  border = false,
  className,
  render,
  ref,
  ...props
}: HnItemProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'item',
      'data-border': flag(border),
      className: cx('hn-item', className),
    },
  })
}

export type HnItemGroupProps = useRender.ComponentProps<'ul'>

/**
 * A list of items, with a line between them. `render={<ol />}` makes it an ordered list.
 */
export function HnItemGroup({
  className,
  render,
  ref,
  ...props
}: HnItemGroupProps) {
  return useRender({
    defaultTagName: 'ul',
    render,
    ref,
    props: {
      // Safari does not say that a list without markers is a list, unless it has the role.
      role: 'list',
      ...props,
      'data-slot': 'item-group',
      className: cx('hn-item-group', className),
    },
  })
}

export interface HnItemMediaProps extends Omit<
  ComponentProps<'span'>,
  'children'
> {
  /** One element, which gets the class and the other props. */
  children: ReactElement
}

/** Places the icon, avatar or image inside it at the start of an item. It adds no element. */
export function HnItemMedia({
  className,
  children,
  ref,
  ...props
}: HnItemMediaProps) {
  return useRender({
    render: children,
    ref,
    props: {
      ...props,
      'data-slot': 'item-media',
      className: cx('hn-item-media', className),
    },
  })
}

export type HnItemContentProps = ComponentProps<'div'>

/** Holds the heading and the text of an item, between the media and the actions. */
export function HnItemContent({ className, ...props }: HnItemContentProps) {
  return (
    <div
      {...props}
      data-slot="item-content"
      className={cx('hn-item-content', className)}
    />
  )
}

export type HnItemHeadingProps = useRender.ComponentProps<'span'>

/** The name of an item. `render` makes it a heading, such as `<h3 />`. */
export function HnItemHeading({
  className,
  render,
  ref,
  ...props
}: HnItemHeadingProps) {
  return useRender({
    defaultTagName: 'span',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'item-heading',
      className: cx('hn-item-heading', className),
    },
  })
}

export type HnItemTextProps = useRender.ComponentProps<'p'>

/** Less important text of an item. Use `render={<span />}` in a link. */
export function HnItemText({
  className,
  render,
  ref,
  ...props
}: HnItemTextProps) {
  return useRender({
    defaultTagName: 'p',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'item-text',
      className: cx('hn-item-text', className),
    },
  })
}

export type HnItemActionsProps = useRender.ComponentProps<'div'>

/** Holds the buttons or links at the end of an item. */
export function HnItemActions({
  className,
  render,
  ref,
  ...props
}: HnItemActionsProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'item-actions',
      className: cx('hn-item-actions', className),
    },
  })
}
