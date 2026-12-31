'use client'
import { mergeProps } from '@base-ui/react/merge-props'
import '@hieno/styles/notification.css'
import '@hieno/tokens/tokens.css'
import {
  type ComponentProps,
  type FocusEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import {
  cx,
  flag,
  useControllable,
  useIsomorphicLayoutEffect,
  useMergedRefs,
} from '../shared'
import {
  type HnNotificationTexts,
  useNotificationTexts,
} from './notification-texts'

/** The meaning of a notification. */
export type HnNotificationVariant = 'info' | 'success' | 'alert' | 'error'

/** The size of a notification. `large` is only for a notification between other content. */
export type HnNotificationSize = 'small' | 'medium' | 'large'

/** Between other content, or on top of the page at one of its edges. */
export type HnNotificationPosition =
  | 'inline'
  | 'top-start'
  | 'top-center'
  | 'top-end'
  | 'bottom-start'
  | 'bottom-center'
  | 'bottom-end'

// Slower than most people read, with time to notice the notification first.
const SHORTEST_TIME = 4000
const TIME_TO_NOTICE = 1000
const TIME_PER_CHARACTER = 60

export interface HnNotificationProps extends ComponentProps<'div'> {
  /** The meaning. It changes the colours, the icon and what screen readers say. */
  variant?: HnNotificationVariant
  /** A short text that says what happened. A small notification does not show it. */
  label?: string
  /** The level of the label as a heading of the page. */
  headingLevel?: number
  /** The size. */
  size?: HnNotificationSize
  /** Where the notification is. */
  position?: HnNotificationPosition
  /** Whether people see the notification, when the app decides. */
  open?: boolean
  /** Whether people see it at first, when the app does not decide. */
  defaultOpen?: boolean
  /** Runs when people close it, or when its time is over. */
  onOpenChange?: (open: boolean) => void
  /** Whether people can close it with a button. */
  dismissible?: boolean
  /**
   * Whether it closes itself after a time. It waits while people point at it or have focus
   * in it. Between other content it always stays.
   */
  autoClose?: boolean
  /** The time in milliseconds. By default it depends on the length of the text. */
  autoCloseDuration?: number
  /** Whether the label takes focus when the notification appears. */
  autoFocus?: boolean
  /** Built-in texts to replace in this notification. The others stay the same. */
  texts?: Partial<HnNotificationTexts>
}

/** Tells people about something that happened, or that they need to know. */
export function HnNotification({
  variant = 'info',
  label,
  headingLevel = 2,
  size = 'medium',
  position = 'inline',
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  dismissible = false,
  autoClose = false,
  autoCloseDuration,
  autoFocus = false,
  texts,
  className,
  children,
  ref,
  ...props
}: HnNotificationProps) {
  const allTexts = useNotificationTexts(texts)
  const id = useId()
  const hostRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLSpanElement>(null)
  const previousFocus = useRef<HTMLElement>(null)
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange)

  // Screen readers notice a change only in a live region that is already on the page, so the
  // content comes after it.
  const [hasRegion, setHasRegion] = useState(false)
  useEffect(() => setHasRegion(true), [])
  const isInline = position === 'inline'
  const isVisible = open && (isInline || hasRegion)

  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  // Not every browser says that the pointer or focus left something that disappeared.
  if (!isVisible && (isHovered || isFocused)) {
    setIsHovered(false)
    setIsFocused(false)
  }

  const latestSetOpen = useRef(setOpen)
  useEffect(() => {
    latestSetOpen.current = setOpen
  })

  const isTiming =
    autoClose && !isInline && isVisible && !isHovered && !isFocused
  useIsomorphicLayoutEffect(() => {
    if (!isTiming) return
    const { length } =
      `${label ?? ''}${bodyRef.current?.textContent.trim() ?? ''}`
    const duration =
      autoCloseDuration ??
      Math.max(SHORTEST_TIME, TIME_TO_NOTICE + TIME_PER_CHARACTER * length)
    if (progressRef.current) {
      progressRef.current.style.animationDuration = `${duration}ms`
    }
    const timer = setTimeout(() => latestSetOpen.current(false), duration)
    return () => clearTimeout(timer)
  }, [isTiming, autoCloseDuration, label])

  useEffect(() => {
    if (autoFocus && isVisible) headingRef.current?.focus()
  }, [autoFocus, isVisible])

  const close = () => {
    // First, because focus would go to the start of the page with the button.
    if (isFocused) previousFocus.current?.focus()
    setOpen(false)
  }

  const events = {
    onMouseEnter: () => setIsHovered(true),
    onMouseLeave: () => setIsHovered(false),
    onFocus: ({ relatedTarget }: FocusEvent) => {
      setIsFocused(true)
      if (
        relatedTarget instanceof HTMLElement &&
        !hostRef.current?.contains(relatedTarget)
      ) {
        previousFocus.current = relatedTarget
      }
    },
    onBlur: () => setIsFocused(false),
  }

  const isUrgent = variant === 'alert' || variant === 'error'
  const liveRole = isUrgent ? 'alert' : 'status'
  return (
    <div
      role={isInline ? 'region' : undefined}
      aria-label={isInline && !label ? allTexts.name : undefined}
      aria-labelledby={isInline && label ? id : undefined}
      hidden={isInline && !open}
      {...mergeProps<'div'>(events, props)}
      ref={useMergedRefs(hostRef, ref)}
      className={cx('hn-notification', className)}
      data-slot="notification"
      data-variant={variant}
      data-size={size}
      data-position={position}
      data-open={flag(isVisible)}
    >
      {isTiming && (
        <span ref={progressRef} className="hn-notification-progress" />
      )}
      <div
        className="hn-notification-content"
        role={isInline ? undefined : liveRole}
      >
        {isVisible && (
          <>
            <div
              ref={headingRef}
              className="hn-notification-label"
              id={id}
              role={isInline && label ? 'heading' : undefined}
              aria-level={isInline && label ? headingLevel : undefined}
              tabIndex={autoFocus ? -1 : undefined}
            >
              <span
                className="hn-notification-icon"
                role="img"
                aria-label={allTexts[variant]}
              />
              {label && (
                <span className="hn-notification-label-text">{label}</span>
              )}
            </div>
            <div ref={bodyRef} className="hn-notification-body">
              {children}
            </div>
          </>
        )}
      </div>
      {dismissible && isVisible && (
        <button
          className="hn-notification-close"
          type="button"
          aria-label={allTexts.close}
          onClick={close}
        />
      )}
    </div>
  )
}
