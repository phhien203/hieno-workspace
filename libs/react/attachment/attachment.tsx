'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/attachment.css'
import '@hieno/tokens/tokens.css'
import type { ComponentProps, ReactElement } from 'react'
import { cx } from '../shared'

/** How far the file of an attachment is. */
export type HnAttachmentState = 'done' | 'uploading' | 'error'

/** Whether the image is next to the name or above it. */
export type HnAttachmentLayout = 'horizontal' | 'vertical'

export interface HnAttachmentProps extends useRender.ComponentProps<'div'> {
  /** How far the file is. Say it in the text too, because this changes only the appearance. */
  state?: HnAttachmentState
  /** Whether the image is next to the name or above it. */
  layout?: HnAttachmentLayout
}

/**
 * A file that belongs to a message, with its name and what people can do with it.
 * `render={<li />}` puts it in a group.
 */
export function HnAttachment({
  state = 'done',
  layout = 'horizontal',
  className,
  render,
  ref,
  ...props
}: HnAttachmentProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'attachment',
      'data-layout': layout,
      'data-state': state,
      className: cx('hn-attachment', className),
    },
  })
}

export interface HnAttachmentMediaProps extends Omit<
  ComponentProps<'span'>,
  'children'
> {
  /** An image or an icon, which gets the class and the other props. */
  children?: ReactElement
}

/** What is before the name. Without children, it is an icon for the state of the file. */
export function HnAttachmentMedia({
  className,
  children,
  ref,
  ...props
}: HnAttachmentMediaProps) {
  return useRender({
    defaultTagName: 'span',
    render: children,
    ref,
    props: {
      ...(!children && { 'aria-hidden': true }),
      ...props,
      'data-slot': 'attachment-media',
      className: cx(
        children ? 'hn-attachment-media' : 'hn-attachment-icon',
        className,
      ),
    },
  })
}

export type HnAttachmentContentProps = ComponentProps<'div'>

/** Holds the name and the text, and an `HnProgress` while the file is on its way. */
export function HnAttachmentContent({
  className,
  ...props
}: HnAttachmentContentProps) {
  return (
    <div
      {...props}
      data-slot="attachment-content"
      className={cx('hn-attachment-content', className)}
    />
  )
}

export type HnAttachmentNameProps = useRender.ComponentProps<'span'>

/**
 * The name of the file. With `render={<a href="…" />}` or `render={<button type="button" />}`,
 * people can press the whole attachment.
 */
export function HnAttachmentName({
  className,
  render,
  ref,
  ...props
}: HnAttachmentNameProps) {
  return useRender({
    defaultTagName: 'span',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'attachment-name',
      className: cx('hn-attachment-name', className),
    },
  })
}

export type HnAttachmentTextProps = ComponentProps<'span'>

/** Less important text, such as the size of the file, or what went wrong. */
export function HnAttachmentText({
  className,
  ...props
}: HnAttachmentTextProps) {
  return (
    <span
      {...props}
      data-slot="attachment-text"
      className={cx('hn-attachment-text', className)}
    />
  )
}

export type HnAttachmentActionsProps = ComponentProps<'div'>

/** Holds the buttons of an attachment, such as one that removes it. */
export function HnAttachmentActions({
  className,
  ...props
}: HnAttachmentActionsProps) {
  return (
    <div
      {...props}
      data-slot="attachment-actions"
      className={cx('hn-attachment-actions', className)}
    />
  )
}

export type HnAttachmentGroupProps = ComponentProps<'ul'>

/** A list of attachments next to each other. */
export function HnAttachmentGroup({
  className,
  ...props
}: HnAttachmentGroupProps) {
  return (
    <ul
      // Safari does not say that a list without markers is a list, unless it has the role.
      role="list"
      {...props}
      data-slot="attachment-group"
      className={cx('hn-attachment-group', className)}
    />
  )
}
