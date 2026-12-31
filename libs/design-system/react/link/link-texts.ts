'use client'
import { createTexts } from '../shared'

/** The built-in texts of links that open a new tab or go to another site. */
export interface HnLinkTexts {
  /** Behind a link that opens a new tab, in parentheses. */
  readonly newTab: string
  /** Behind a link to another site, in parentheses. Only screen readers get it. */
  readonly external: string
}

/** Replaces built-in texts of every link inside it. */
export const [HnLinkTextsProvider, useLinkTexts] = createTexts<HnLinkTexts>({
  newTab: 'opens in a new tab',
  external: 'goes to another site',
})
