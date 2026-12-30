import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/** The built-in texts of `hnFooter`. */
export interface HnFooterTexts {
  /** The name of the navigation, for screen readers. */
  readonly navigation: string
  readonly backToTop: string
}

const ENGLISH: HnFooterTexts = {
  navigation: 'Footer',
  backToTop: 'Back to top',
}

export const HN_FOOTER_TEXTS = new InjectionToken<() => HnFooterTexts>(
  'HN_FOOTER_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every `hnFooter` in an app, route or component. Texts that are left out
 * stay in English. Pass a function that reads a signal when the language can change while the
 * app runs.
 */
export function hnProvideFooterTexts(
  texts: Partial<HnFooterTexts> | (() => Partial<HnFooterTexts>),
): Provider {
  return hnProvideTexts(HN_FOOTER_TEXTS, ENGLISH, texts)
}
