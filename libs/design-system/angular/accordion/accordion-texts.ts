import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/** The built-in texts of `hn-accordion`. */
export interface HnAccordionTexts {
  /** The button at the end of the content. */
  readonly close: string
  /** The name of that button for screen readers. It has to contain `close`. */
  readonly closeName: (heading: string, close: string) => string
}

const ENGLISH: HnAccordionTexts = {
  close: 'Close',
  closeName: (heading, close) => `${close} ${heading}`,
}

export const HN_ACCORDION_TEXTS = new InjectionToken<() => HnAccordionTexts>(
  'HN_ACCORDION_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every `hn-accordion` in an app, route or component. Texts that
 * are left out stay in English. Pass a function that reads a signal when the language can
 * change while the app runs.
 */
export function hnProvideAccordionTexts(
  texts: Partial<HnAccordionTexts> | (() => Partial<HnAccordionTexts>),
): Provider {
  return hnProvideTexts(HN_ACCORDION_TEXTS, ENGLISH, texts)
}
