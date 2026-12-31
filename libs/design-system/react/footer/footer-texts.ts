'use client'
import { createTexts } from '../shared'

/** The built-in texts of `HnFooter`. */
export interface HnFooterTexts {
  /** The name of the navigation, for screen readers. */
  readonly navigation: string
  /** The button that goes to the start of the page. */
  readonly backToTop: string
}

/** Replaces built-in texts of every `HnFooter` inside it. */
export const [HnFooterTextsProvider, useFooterTexts] =
  createTexts<HnFooterTexts>({
    navigation: 'Footer',
    backToTop: 'Back to top',
  })
