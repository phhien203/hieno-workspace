'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/message-scroller.css'
import '@hieno/tokens/tokens.css'
import {
  type ComponentProps,
  type Ref,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import { HnButton } from '../button'
import { cx, flag, useIsomorphicLayoutEffect } from '../shared'
import {
  ConversationScroll,
  type HnMessageScrollerStart,
} from './conversation-scroll'
import {
  type HnMessageScrollerTexts,
  useMessageScrollerTexts,
} from './message-scroller-texts'

export type { HnMessageScrollerStart }

/** What an app can do with an `HnMessageScroller`. */
export interface HnMessageScrollerActions {
  /** Goes to the latest message, and follows new ones again. */
  scrollToEnd: () => void
  /** Goes to the message with this id. Returns false when there is no such message. */
  scrollToMessage: (id: string) => boolean
}

export interface HnMessageScrollerProps extends ComponentProps<'div'> {
  /** Whether it follows new messages while people are at the end. */
  follow?: boolean
  /** Where the conversation opens. */
  startAt?: HnMessageScrollerStart
  /** A ref that gets the functions to scroll it. */
  actionsRef?: Ref<HnMessageScrollerActions>
  /** Built-in texts to replace in this component. The others stay the same. */
  texts?: Partial<HnMessageScrollerTexts>
}

/**
 * Holds the messages of a conversation. It follows new messages while people are at the end,
 * and stays where they are when they read something earlier.
 */
export function HnMessageScroller({
  follow = true,
  startAt = 'end',
  actionsRef,
  texts,
  className,
  children,
  ...props
}: HnMessageScrollerProps) {
  const { name, latest } = useMessageScrollerTexts(texts)
  const [state, setState] = useState({ isScrollable: false, hasLater: false })
  const area = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const spacer = useRef<HTMLDivElement>(null)
  const scroll = useRef<ConversationScroll>(null)

  useIsomorphicLayoutEffect(() => {
    if (!area.current || !content.current || !spacer.current) return
    scroll.current = new ConversationScroll(
      area.current,
      content.current,
      spacer.current,
      { follow, startAt },
      (next) =>
        setState((last) =>
          last.isScrollable === next.isScrollable &&
          last.hasLater === next.hasLater
            ? last
            : next,
        ),
    )
    return scroll.current.connect()
    // The next effect passes the options when they change.
  }, [])

  useIsomorphicLayoutEffect(() => {
    scroll.current?.configure({ follow, startAt })
  }, [follow, startAt])

  useImperativeHandle(
    actionsRef,
    () => ({
      scrollToEnd: () => scroll.current?.scrollToEnd(),
      scrollToMessage: (id) => scroll.current?.scrollToMessage(id) ?? false,
    }),
    [],
  )

  const goToLatest = () => {
    // First, because the button goes away.
    area.current?.focus({ preventScroll: true })
    scroll.current?.scrollToEnd()
  }

  return (
    <div
      {...props}
      data-slot="message-scroller"
      className={cx('hn-message-scroller', className)}
    >
      <div
        ref={area}
        className="hn-message-scroller-viewport"
        role="region"
        aria-label={name}
        tabIndex={state.isScrollable ? 0 : -1}
      >
        <div
          ref={content}
          className="hn-message-scroller-content"
          role="log"
          aria-relevant="additions"
        >
          {children}
          {/* ConversationScroll changes it, so its attributes here stay the same. */}
          <div ref={spacer} aria-hidden="true" hidden />
        </div>
      </div>
      {state.hasLater && (
        <div className="hn-message-scroller-latest">
          <HnButton
            type="button"
            size="small"
            variant="secondary"
            iconStart={<span className="hn-message-scroller-icon" />}
            onClick={goToLatest}
          >
            {latest}
          </HnButton>
        </div>
      )}
    </div>
  )
}

export interface HnMessageScrollerItemProps extends useRender.ComponentProps<'div'> {
  /** The id of the message, which keeps people at the same place when earlier ones load. */
  messageId: string
  /** Whether it moves near the top when it is new, so that people read what follows from its start. */
  anchor?: boolean
}

/** Holds one message or marker, directly inside an `HnMessageScroller`. */
export function HnMessageScrollerItem({
  messageId,
  anchor = false,
  className,
  render,
  ref,
  ...props
}: HnMessageScrollerItemProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'message-scroller-item',
      'data-message-id': messageId,
      'data-anchor': flag(anchor),
      className: cx('hn-message-scroller-item', className),
    },
  })
}
