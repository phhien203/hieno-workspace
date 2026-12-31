'use client'
import { createTexts } from '../shared'

/** The built-in texts of `HnAccordion`. */
export interface HnAccordionTexts {
  /** The button at the end of the content. Its name also contains the heading. */
  readonly close: string
}

/** Replaces built-in texts of every `HnAccordion` inside it. */
export const [HnAccordionTextsProvider, useAccordionTexts] =
  createTexts<HnAccordionTexts>({ close: 'Close' })
