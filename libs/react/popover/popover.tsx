'use client'
import { Popover } from '@base-ui/react/popover'
import '@hieno/styles/dialog.css'
import '@hieno/styles/overlay.css'
import '@hieno/styles/popover.css'
import '@hieno/tokens/tokens.css'
import {
  type ComponentProps,
  type RefObject,
  createContext,
  use,
  useMemo,
  useRef,
} from 'react'
import { type HnDialogTexts, useDialogTexts } from '../dialog/dialog-texts'
import {
  type PartProps,
  TextContextProvider,
  cx,
  useMergedRefs,
  useScrollable,
  useTextContext,
  useTextContextRef,
} from '../shared'

interface PopoverContextValue {
  readonly texts?: Partial<HnDialogTexts>
  readonly headingRef: RefObject<HTMLHeadingElement | null>
  readonly actionsRef: RefObject<Popover.Root.Actions | null>
}

const PopoverContext = createContext<PopoverContextValue>({
  headingRef: { current: null },
  actionsRef: { current: null },
})

export interface HnPopoverProps extends Pick<
  Popover.Root.Props,
  'children' | 'defaultOpen' | 'onOpenChange' | 'open'
> {
  /** Built-in texts to replace in this popover. The others stay the same. */
  texts?: Partial<HnDialogTexts>
}

/**
 * A panel next to the button that opens it, for something small that people do without
 * leaving the page.
 */
export function HnPopover({ texts, ...props }: HnPopoverProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const actionsRef = useRef<Popover.Root.Actions>(null)
  const context = useMemo(() => ({ texts, headingRef, actionsRef }), [texts])
  return (
    <PopoverContext value={context}>
      <TextContextProvider>
        <Popover.Root {...props} actionsRef={actionsRef} />
      </TextContextProvider>
    </PopoverContext>
  )
}

export type HnPopoverTriggerProps = PartProps<Popover.Trigger.Props>

/** The button that opens and closes the popover. Use `render` to give it an appearance. */
export function HnPopoverTrigger({ ref, ...props }: HnPopoverTriggerProps) {
  return (
    <Popover.Trigger
      data-slot="popover-trigger"
      {...props}
      ref={useMergedRefs(useTextContextRef(), ref)}
    />
  )
}

export type HnPopoverCloseProps = PartProps<Popover.Close.Props>

/** A button in the popover that closes it. Use `render` to give it an appearance. */
export function HnPopoverClose(props: HnPopoverCloseProps) {
  return <Popover.Close data-slot="popover-close" {...props} />
}

export type HnPopoverContentProps = PartProps<Popover.Popup.Props>

/** The panel. It holds a header and a body. */
export function HnPopoverContent({
  className,
  children,
  ...props
}: HnPopoverContentProps) {
  const { headingRef, actionsRef } = use(PopoverContext)
  const { dir, lang } = useTextContext()
  // The popover is at the end of the page. Its two ends notice that people tab out of it, and
  // focus goes back to the button.
  const end = (
    <span
      className="hn-popover-end"
      tabIndex={0}
      onFocus={() => actionsRef.current?.close()}
    />
  )
  return (
    <Popover.Portal>
      <Popover.Positioner
        // The library that places the panel reads the direction here.
        dir={dir}
        className="hn-overlay-anchored"
        align="start"
        sideOffset={8}
        collisionPadding={0}
        positionMethod="fixed"
      >
        <Popover.Popup
          dir={dir}
          lang={lang}
          initialFocus={headingRef}
          {...props}
          data-slot="popover-content"
          className={cx('hn-dialog hn-popover', className)}
        >
          {end}
          {children}
          {end}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  )
}

export type HnPopoverHeaderProps = ComponentProps<'div'>

/** Holds the heading, and adds the button that closes the popover. */
export function HnPopoverHeader({
  className,
  children,
  ...props
}: HnPopoverHeaderProps) {
  const { close } = useDialogTexts(use(PopoverContext).texts)
  return (
    <div
      {...props}
      data-slot="popover-header"
      className={cx('hn-dialog-header', className)}
    >
      {children}
      <Popover.Close className="hn-dialog-close" aria-label={close} />
    </div>
  )
}

export type HnPopoverHeadingProps = PartProps<Popover.Title.Props>

/** The heading, which is also the name of the popover. It gets focus when the popover opens. */
export function HnPopoverHeading({
  className,
  ref,
  ...props
}: HnPopoverHeadingProps) {
  const { headingRef } = use(PopoverContext)
  return (
    <Popover.Title
      {...props}
      ref={useMergedRefs(headingRef, ref)}
      data-slot="popover-heading"
      className={cx('hn-dialog-heading', className)}
      tabIndex={-1}
    />
  )
}

export type HnPopoverBodyProps = ComponentProps<'div'>

/** What is under the header. It scrolls when it does not fit. */
export function HnPopoverBody({ className, ...props }: HnPopoverBodyProps) {
  const area = useScrollable()
  return (
    <div className="hn-dialog-content" {...area.props}>
      <div
        {...props}
        data-slot="popover-body"
        className={cx('hn-dialog-body', className)}
      />
    </div>
  )
}
