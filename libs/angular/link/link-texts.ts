import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/** The built-in texts of links that open a new tab or go to another site. */
export interface HnLinkTexts {
  /** Behind a link that opens a new tab, in parentheses. */
  readonly newTab: string
  /** Behind a link to another site, in parentheses. Only screen readers get it. */
  readonly external: string
}

const ENGLISH: HnLinkTexts = {
  newTab: 'opens in a new tab',
  external: 'goes to another site',
}

export const HN_LINK_TEXTS = new InjectionToken<() => HnLinkTexts>(
  'HN_LINK_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every link in an app, route or component. Texts that are left out
 * stay in English. Pass a function that reads a signal when the language can change while the
 * app runs.
 */
export function hnProvideLinkTexts(
  texts: Partial<HnLinkTexts> | (() => Partial<HnLinkTexts>),
): Provider {
  return hnProvideTexts(HN_LINK_TEXTS, ENGLISH, texts)
}
