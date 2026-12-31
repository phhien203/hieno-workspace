'use client'
import { Dialog } from '@base-ui/react/dialog'
import '@hieno/styles/dialog.css'
import '@hieno/styles/overlay.css'
import '@hieno/tokens/tokens.css'
import {
  type ComponentProps,
  type RefObject,
  createContext,
  use,
  useMemo,
  useRef,
} from 'react'
import {
  type PartProps,
  TextContextMarker,
  TextContextProvider,
  cx,
  useMergedRefs,
  useScrollable,
  useTextContext,
} from '../shared'
import { type HnDialogTexts, useDialogTexts } from './dialog-texts'

interface DialogContextValue {
  readonly dismissible: boolean
  readonly texts?: Partial<HnDialogTexts>
  readonly headingRef: RefObject<HTMLHeadingElement | null>
}

const DialogContext = createContext<DialogContextValue>({
  dismissible: true,
  headingRef: { current: null },
})

export interface HnDialogProps extends Pick<
  Dialog.Root.Props,
  'children' | 'defaultOpen' | 'onOpenChange' | 'open'
> {
  /**
   * Whether people can close it with the button in the corner and with Escape. If not, the
   * actions have to close it.
   */
  dismissible?: boolean
  /** Built-in texts to replace in this dialog. The others stay the same. */
  texts?: Partial<HnDialogTexts>
}

/** @internal A sheet and a drawer are dialogs in another place. */
export function DialogRoot({
  dismissible = true,
  closesOutside,
  texts,
  onOpenChange,
  ...props
}: HnDialogProps &
  Pick<Dialog.Root.Props, 'actionsRef'> & { closesOutside: boolean }) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const context = useMemo(
    () => ({ dismissible, texts, headingRef }),
    [dismissible, texts],
  )
  return (
    <DialogContext value={context}>
      <TextContextProvider>
        <Dialog.Root
          {...props}
          disablePointerDismissal={!closesOutside || !dismissible}
          onOpenChange={(open, details) => {
            if (!dismissible && details.reason === 'escape-key') {
              details.cancel()
              return
            }
            onOpenChange?.(open, details)
          }}
        />
      </TextContextProvider>
    </DialogContext>
  )
}

/** Asks for an answer on top of the page. People cannot use the page until they close it. */
export function HnDialog(props: HnDialogProps) {
  return <DialogRoot {...props} closesOutside={false} />
}

export type HnDialogTriggerProps = PartProps<Dialog.Trigger.Props>

/** The button that opens the dialog. Use `render` to give it an appearance. */
export function HnDialogTrigger(props: HnDialogTriggerProps) {
  return <Dialog.Trigger data-slot="dialog-trigger" {...props} />
}

export type HnDialogCloseProps = PartProps<Dialog.Close.Props>

/** A button in the dialog that closes it. Use `render` to give it an appearance. */
export function HnDialogClose(props: HnDialogCloseProps) {
  return <Dialog.Close data-slot="dialog-close" {...props} />
}

/** Whether a dialog is about something dangerous, such as deleting. */
export type HnDialogVariant = 'primary' | 'danger'

export interface HnDialogContentProps extends ComponentProps<'div'> {
  /** Whether it is about something dangerous. */
  variant?: HnDialogVariant
  /** The element that gets focus instead of the heading. */
  initialFocus?: RefObject<HTMLElement | null>
}

/** @internal */
export function DialogPanel({
  variant = 'primary',
  initialFocus,
  className,
  side,
  ...props
}: HnDialogContentProps & { side?: 'start' | 'end' | 'bottom' }) {
  const { headingRef } = use(DialogContext)
  const { dir, lang } = useTextContext()
  return (
    <>
      <TextContextMarker className="hn-dialog-host" />
      <Dialog.Portal>
        <Dialog.Backdrop className="hn-overlay-backdrop hn-dialog-backdrop" />
        <Dialog.Viewport
          className="hn-overlay-viewport"
          dir={dir}
          data-side={side}
        >
          <Dialog.Popup
            className="hn-overlay-popup"
            initialFocus={initialFocus ?? headingRef}
          >
            <div
              dir={dir}
              lang={lang}
              {...props}
              data-slot="dialog-content"
              className={cx('hn-dialog', className)}
              data-side={side === 'bottom' ? undefined : side}
              data-variant={variant}
            />
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </>
  )
}

/** The panel. It holds a header, a body and actions. */
export function HnDialogContent(props: HnDialogContentProps) {
  return <DialogPanel {...props} />
}

export type HnDialogHeaderProps = ComponentProps<'div'>

/** Holds the heading, and adds the button that closes the dialog. */
export function HnDialogHeader({
  className,
  children,
  ...props
}: HnDialogHeaderProps) {
  const { dismissible, texts } = use(DialogContext)
  const { close } = useDialogTexts(texts)
  return (
    <div
      {...props}
      data-slot="dialog-header"
      className={cx('hn-dialog-header', className)}
    >
      {children}
      {dismissible && (
        <Dialog.Close className="hn-dialog-close" aria-label={close} />
      )}
    </div>
  )
}

export type HnDialogHeadingProps = PartProps<Dialog.Title.Props>

/** The heading, which is also the name of the dialog. It gets focus when the dialog opens. */
export function HnDialogHeading({
  className,
  ref,
  ...props
}: HnDialogHeadingProps) {
  const { headingRef } = use(DialogContext)
  return (
    <Dialog.Title
      {...props}
      ref={useMergedRefs(headingRef, ref)}
      data-slot="dialog-heading"
      className={cx('hn-dialog-heading', className)}
      tabIndex={-1}
    />
  )
}

export type HnDialogBodyProps = ComponentProps<'div'>

/** What is between the header and the actions. It scrolls when it does not fit. */
export function HnDialogBody({ className, ...props }: HnDialogBodyProps) {
  const area = useScrollable()
  return (
    <div className="hn-dialog-content" {...area.props}>
      <div
        {...props}
        data-slot="dialog-body"
        className={cx('hn-dialog-body', className)}
      />
    </div>
  )
}

export type HnDialogDescriptionProps = PartProps<Dialog.Description.Props>

/** A short text in the body. Screen readers say it after the heading. */
export function HnDialogDescription(props: HnDialogDescriptionProps) {
  return <Dialog.Description data-slot="dialog-description" {...props} />
}

export type HnDialogActionsProps = ComponentProps<'div'>

/** Holds the buttons at the end of a dialog. */
export function HnDialogActions({ className, ...props }: HnDialogActionsProps) {
  return (
    <div
      {...props}
      data-slot="dialog-actions"
      className={cx('hn-dialog-actions', className)}
    />
  )
}
