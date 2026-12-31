'use client'
import { createTexts } from '../shared'

/** The built-in texts of `HnCodeBlock`. */
export interface HnCodeBlockTexts {
  /** The button that copies the code. */
  readonly copy: string
  /** The name of that button for screen readers. It has to contain `copy`. */
  readonly copyName: (label: string, copy: string) => string
  /** After the code is on the clipboard. */
  readonly copied: string
  /** When the browser does not allow it. */
  readonly failed: string
}

/** Replaces built-in texts of every `HnCodeBlock` inside it. */
export const [HnCodeBlockTextsProvider, useCodeBlockTexts] =
  createTexts<HnCodeBlockTexts>({
    copy: 'Copy',
    copyName: (label, copy) => `${copy} ${label}`,
    copied: 'Copied',
    failed: 'Could not copy',
  })
