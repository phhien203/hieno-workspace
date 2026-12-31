'use client'
import '@hieno/styles/sheet.css'
import '@hieno/tokens/tokens.css'
import {
  DialogPanel,
  DialogRoot,
  type HnDialogContentProps,
  type HnDialogProps,
} from '../dialog/dialog'
import { cx } from '../shared'

export type HnSheetProps = HnDialogProps

/**
 * A dialog that is as high as the window, at one of its sides. People cannot use the page
 * until they close it. Its other parts are those of `HnDialog`.
 */
export function HnSheet(props: HnSheetProps) {
  return <DialogRoot {...props} closesOutside={false} />
}

/** The side of the window, in the direction of the text. */
export type HnSheetSide = 'start' | 'end'

export interface HnSheetContentProps extends Omit<
  HnDialogContentProps,
  'variant'
> {
  /** The side of the window, in the direction of the text. */
  side?: HnSheetSide
}

/** The panel. It holds a header, a body and actions of `HnDialog`. */
export function HnSheetContent({
  side = 'end',
  className,
  ...props
}: HnSheetContentProps) {
  return (
    <DialogPanel {...props} side={side} className={cx('hn-sheet', className)} />
  )
}
