'use client'
import { createTexts } from '../shared'

/** The built-in texts of dialogs, sheets, drawers and popovers. */
export interface HnDialogTexts {
  /** The name of the button in the corner. */
  readonly close: string
}

/** Replaces built-in texts of every dialog, sheet, drawer and popover inside it. */
export const [HnDialogTextsProvider, useDialogTexts] =
  createTexts<HnDialogTexts>({ close: 'Close' })
