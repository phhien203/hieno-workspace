'use client'
import '@hieno/styles/message.css'
import '@hieno/styles/visually-hidden.css'
import '@hieno/tokens/tokens.css'
import {
  type ComponentProps,
  createContext,
  use,
  useId,
  useMemo,
  useState,
} from 'react'
import { HnAvatar, type HnAvatarProps } from '../avatar'
import { cx, useIsomorphicLayoutEffect } from '../shared'

/** The side of a conversation. People see their own messages at the end. */
export type HnMessageSide = 'start' | 'end'

const MessageContext = createContext<{
  headerId?: string
  setOwnId?: (id: string | undefined) => void
}>({})

export interface HnMessageProps extends ComponentProps<'article'> {
  /** The side that the message is on. */
  side?: HnMessageSide
}

/** One message in a conversation: who wrote it, what they wrote, and what people can do with it. */
export function HnMessage({
  side = 'start',
  className,
  ...props
}: HnMessageProps) {
  const headerId = useId()
  const [ownId, setOwnId] = useState<string>()
  const context = useMemo(() => ({ headerId, setOwnId }), [headerId])
  return (
    <MessageContext value={context}>
      <article
        aria-labelledby={props['aria-label'] ? undefined : (ownId ?? headerId)}
        {...props}
        data-slot="message"
        data-side={side}
        className={cx('hn-message', className)}
      />
    </MessageContext>
  )
}

export type HnMessageAvatarProps = HnAvatarProps

/**
 * The avatar of the person, before the content. It takes everything that an `HnAvatar` takes.
 * Screen readers skip it, because the header has the name.
 */
export function HnMessageAvatar({ className, ...props }: HnMessageAvatarProps) {
  return (
    <HnAvatar
      {...props}
      className={cx('hn-message-avatar', className)}
      aria-hidden="true"
    />
  )
}

export type HnMessageContentProps = ComponentProps<'div'>

/** Holds the header, the message and the footer. */
export function HnMessageContent({
  className,
  ...props
}: HnMessageContentProps) {
  return (
    <div
      {...props}
      data-slot="message-content"
      className={cx('hn-message-content', className)}
    />
  )
}

export interface HnMessageHeaderProps extends ComponentProps<'p'> {
  /** Whether only screen readers get it, because people see in another way who wrote this. */
  visuallyHidden?: boolean
}

/** Who wrote a message, and when. It names the message for screen readers. */
export function HnMessageHeader({
  visuallyHidden = false,
  id,
  className,
  ...props
}: HnMessageHeaderProps) {
  const { headerId, setOwnId } = use(MessageContext)
  useIsomorphicLayoutEffect(() => {
    setOwnId?.(id)
    return () => setOwnId?.(undefined)
  }, [id, setOwnId])
  return (
    <p
      {...props}
      id={id ?? headerId}
      data-slot="message-header"
      className={cx(
        'hn-message-header',
        visuallyHidden && 'hn-visually-hidden',
        className,
      )}
    />
  )
}

export type HnMessageFooterProps = ComponentProps<'div'>

/** What is below a message, such as "Read" or buttons. */
export function HnMessageFooter({ className, ...props }: HnMessageFooterProps) {
  return (
    <div
      {...props}
      data-slot="message-footer"
      className={cx('hn-message-footer', className)}
    />
  )
}

export type HnMessageGroupProps = ComponentProps<'div'>

/**
 * Messages of one person after each other, with less space between them. Messages without an
 * avatar keep the space for it.
 */
export function HnMessageGroup({ className, ...props }: HnMessageGroupProps) {
  return (
    <div
      {...props}
      data-slot="message-group"
      className={cx('hn-message-group', className)}
    />
  )
}
