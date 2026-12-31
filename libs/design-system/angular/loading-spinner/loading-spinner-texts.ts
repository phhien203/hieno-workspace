import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/** What screen readers say about `hn-loading-spinner`. */
export interface HnLoadingSpinnerTexts {
  /** When a spinner appears. */
  readonly loading: string
  /** When the last spinner disappears. */
  readonly finished: string
}

const ENGLISH: HnLoadingSpinnerTexts = {
  loading: 'The page is loading',
  finished: 'The page has loaded',
}

export const HN_LOADING_SPINNER_TEXTS = new InjectionToken<
  () => HnLoadingSpinnerTexts
>('HN_LOADING_SPINNER_TEXTS', { factory: () => () => ENGLISH })

/**
 * Replaces built-in texts of every `hn-loading-spinner` in an app, route or component.
 * Texts that are left out stay in English. Pass a function that reads a signal when the
 * language can change while the app runs.
 */
export function hnProvideLoadingSpinnerTexts(
  texts:
    Partial<HnLoadingSpinnerTexts> | (() => Partial<HnLoadingSpinnerTexts>),
): Provider {
  return hnProvideTexts(HN_LOADING_SPINNER_TEXTS, ENGLISH, texts)
}
