'use client'
import { mergeProps } from '@base-ui/react/merge-props'
import { PreviewCard } from '@base-ui/react/preview-card'
import '@hieno/styles/hover-card.css'
import '@hieno/styles/overlay.css'
import '@hieno/tokens/tokens.css'
import {
  type RefObject,
  createContext,
  use,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  type PartProps,
  TextContextProvider,
  cx,
  useMergedRefs,
  useTextContext,
  useTextContextRef,
} from '../shared'

/** How long the pointer rests on the link before the card opens, in milliseconds. */
const OPEN_DELAY = 500

/** How long people have to move the pointer to the card, in milliseconds. */
const CLOSE_DELAY = 300

interface HoverCardContextValue {
  /** The id of the card while it is on the page. */
  readonly cardId?: string
  readonly setCardId: (id: string | undefined) => void
  /** Whether people pressed Escape since they came to the link. */
  readonly isStopped: RefObject<boolean>
}

const HoverCardContext = createContext<HoverCardContextValue>({
  setCardId: () => undefined,
  isStopped: { current: false },
})

export type HnHoverCardProps = Pick<
  PreviewCard.Root.Props,
  'children' | 'defaultOpen' | 'onOpenChange' | 'open'
>

/**
 * A preview of a link, for people who use a mouse or a keyboard. Everything in the card is also
 * behind the link.
 */
export function HnHoverCard({ onOpenChange, ...props }: HnHoverCardProps) {
  const [cardId, setCardId] = useState<string>()
  const isStopped = useRef(false)

  // Base UI closes an open card. This stops one that is about to open.
  useEffect(() => {
    const onKeyDown = ({ key }: KeyboardEvent) => {
      if (key === 'Escape') isStopped.current = true
    }
    document.addEventListener('keydown', onKeyDown, { capture: true })
    return () =>
      document.removeEventListener('keydown', onKeyDown, { capture: true })
  }, [])

  const context = useMemo(() => ({ cardId, setCardId, isStopped }), [cardId])
  return (
    <HoverCardContext value={context}>
      <TextContextProvider>
        <PreviewCard.Root
          {...props}
          onOpenChange={(open, details) => {
            if (open && isStopped.current) details.cancel()
            else onOpenChange?.(open, details)
          }}
        />
      </TextContextProvider>
    </HoverCardContext>
  )
}

export type HnHoverCardTriggerProps = Omit<
  PartProps<PreviewCard.Trigger.Props>,
  'closeDelay' | 'delay' | 'handle' | 'payload'
>

/** The link that the card is about. Use `render` for the link of a router or an `HnLink`. */
export function HnHoverCardTrigger({ ref, ...props }: HnHoverCardTriggerProps) {
  const { cardId, isStopped } = use(HoverCardContext)
  const start = () => {
    isStopped.current = false
  }
  return (
    <PreviewCard.Trigger
      data-slot="hover-card-trigger"
      {...mergeProps<'a'>(
        { onFocus: start, onMouseEnter: start },
        props as HnHoverCardTriggerProps & { className?: string },
      )}
      ref={useMergedRefs(useTextContextRef(), ref)}
      aria-describedby={cx(props['aria-describedby'], cardId) || undefined}
      delay={OPEN_DELAY}
      closeDelay={CLOSE_DELAY}
    />
  )
}

export type HnHoverCardContentProps = PartProps<PreviewCard.Popup.Props>

/** The card. It holds text and images. */
export function HnHoverCardContent({
  className,
  ref,
  ...props
}: HnHoverCardContentProps) {
  const { setCardId } = use(HoverCardContext)
  const { dir, lang } = useTextContext()
  const id = useId()
  const register = useCallback(
    (card: HTMLElement | null) => setCardId(card?.id),
    [setCardId],
  )
  return (
    <PreviewCard.Portal>
      <PreviewCard.Positioner
        // The library that places the panel reads the direction here.
        dir={dir}
        className="hn-overlay-anchored"
        align="start"
        sideOffset={8}
        collisionPadding={0}
        positionMethod="fixed"
      >
        <PreviewCard.Popup
          id={id}
          dir={dir}
          lang={lang}
          {...props}
          ref={useMergedRefs(register, ref)}
          data-slot="hover-card-content"
          className={cx('hn-hover-card', className)}
        />
      </PreviewCard.Positioner>
    </PreviewCard.Portal>
  )
}
