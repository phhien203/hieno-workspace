'use client'
import { Collapsible } from '@base-ui/react/collapsible'
import '@hieno/styles/accordion.css'
import '@hieno/tokens/tokens.css'
import {
  type ComponentProps,
  type RefObject,
  createContext,
  use,
  useId,
  useMemo,
  useRef,
} from 'react'
import {
  type PartProps,
  cx,
  flag,
  useControllable,
  useMergedRefs,
} from '../shared'
import { type HnAccordionTexts, useAccordionTexts } from './accordion-texts'

/** The size of the heading of an accordion. */
export type HnAccordionSize = 'small' | 'medium' | 'large'

/** The level of a heading on the page. */
export type HnAccordionHeadingLevel = 2 | 3 | 4 | 5 | 6

interface AccordionContextValue {
  readonly id: string
  readonly open: boolean
  readonly setOpen: (open: boolean) => void
  readonly texts?: Partial<HnAccordionTexts>
  readonly triggerRef: RefObject<HTMLButtonElement | null>
}

const AccordionContext = createContext<AccordionContextValue>({
  id: '',
  open: false,
  setOpen: () => undefined,
  triggerRef: { current: null },
})

export interface HnAccordionProps extends ComponentProps<'div'> {
  /** Whether people see the content, when the app decides. */
  open?: boolean
  /** Whether people see the content at first, when the app does not decide. */
  defaultOpen?: boolean
  /** Runs when people open or close it, also with the search of the browser. */
  onOpenChange?: (open: boolean) => void
  /** The size of the heading. */
  size?: HnAccordionSize
  /** Whether the accordion has a background and space around it, as a card. */
  card?: boolean
  /** Whether a card has a visible edge. */
  border?: boolean
  /** Built-in texts to replace in this component. The others stay the same. */
  texts?: Partial<HnAccordionTexts>
}

/**
 * A heading that shows and hides the content below it. It holds an `HnAccordionTrigger` and an
 * `HnAccordionContent`.
 */
export function HnAccordion({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  size = 'medium',
  card,
  border,
  texts,
  className,
  ...props
}: HnAccordionProps) {
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange)
  const id = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const context = useMemo(
    () => ({ id, open, setOpen, texts, triggerRef }),
    [id, open, setOpen, texts],
  )

  // Not the accordion of Base UI, because its arrow keys and values are for a group. Here every
  // accordion opens and closes by itself.
  return (
    <AccordionContext value={context}>
      <Collapsible.Root
        {...props}
        open={open}
        onOpenChange={(next) => setOpen(next)}
        data-slot="accordion"
        className={cx('hn-accordion', className)}
        data-size={size}
        data-card={flag(card)}
        data-border={flag(border)}
      />
    </AccordionContext>
  )
}

export interface HnAccordionTriggerProps extends Omit<
  PartProps<Collapsible.Trigger.Props>,
  'id'
> {
  /** The level of the heading, so that it fits the other headings of the page. */
  headingLevel?: HnAccordionHeadingLevel
}

/** The heading, with the button that shows and hides the content. */
export function HnAccordionTrigger({
  headingLevel = 2,
  className,
  ref,
  ...props
}: HnAccordionTriggerProps) {
  const { id, triggerRef } = use(AccordionContext)
  return (
    <div
      className="hn-accordion-heading"
      role="heading"
      aria-level={headingLevel}
    >
      <Collapsible.Trigger
        {...props}
        ref={useMergedRefs<HTMLElement>(
          triggerRef as RefObject<HTMLElement | null>,
          ref,
        )}
        id={`${id}-trigger`}
        aria-controls={`${id}-content`}
        data-slot="accordion-trigger"
        className={cx('hn-accordion-trigger', className)}
      />
    </div>
  )
}

export interface HnAccordionContentProps extends Omit<
  ComponentProps<'div'>,
  'id'
> {
  /** Whether there is a second button to close it, at the end of the content. */
  closeButton?: boolean
}

/** The content. The search of the browser also finds it while it is hidden, and opens it. */
export function HnAccordionContent({
  closeButton = true,
  className,
  children,
  ...props
}: HnAccordionContentProps) {
  const { id, open, setOpen, texts, triggerRef } = use(AccordionContext)
  const { close } = useAccordionTexts(texts)
  return (
    <Collapsible.Panel
      hiddenUntilFound
      {...props}
      id={`${id}-content`}
      role={open ? 'region' : undefined}
      aria-labelledby={open ? `${id}-trigger` : undefined}
      data-slot="accordion-content"
      className={cx('hn-accordion-content', className)}
    >
      <div className="hn-accordion-body">
        {children}
        {closeButton && (
          <button
            className="hn-accordion-close"
            type="button"
            id={`${id}-close`}
            aria-labelledby={`${id}-close ${id}-trigger`}
            onClick={() => {
              // First, because the browser takes focus away from a button that it hides.
              triggerRef.current?.focus()
              setOpen(false)
            }}
          >
            {close}
          </button>
        )}
      </div>
    </Collapsible.Panel>
  )
}
