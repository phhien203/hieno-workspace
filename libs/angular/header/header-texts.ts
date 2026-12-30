import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/** The built-in texts of `hnHeader`. */
export interface HnHeaderTexts {
  /** The button that opens the navigation on a small screen. */
  readonly menu: string
  /** The name of the navigation, for screen readers. */
  readonly navigation: string
}

const ENGLISH: HnHeaderTexts = {
  menu: 'Menu',
  navigation: 'Main',
}

export const HN_HEADER_TEXTS = new InjectionToken<() => HnHeaderTexts>(
  'HN_HEADER_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every `hnHeader` in an app, route or component. Texts that are left out
 * stay in English. Pass a function that reads a signal when the language can change while the
 * app runs.
 */
export function hnProvideHeaderTexts(
  texts: Partial<HnHeaderTexts> | (() => Partial<HnHeaderTexts>),
): Provider {
  return hnProvideTexts(HN_HEADER_TEXTS, ENGLISH, texts)
}
