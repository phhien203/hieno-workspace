import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/** The built-in texts of `hn-select` and `hn-multi-select`. */
export interface HnSelectTexts {
  /** The name of the input that filters the options. */
  readonly filter: string
  /** The number of options that match the filter. */
  readonly results: (count: number) => string
  /** The name of the button that removes one choice. */
  readonly remove: (label: string) => string
  /** The button that removes every choice. */
  readonly removeAll: string
  /** Screen readers say this after people remove a choice. */
  readonly removed: (label: string) => string
  /** Screen readers say this after people remove every choice. */
  readonly removedAll: string
}

const ENGLISH: HnSelectTexts = {
  filter: 'Filter the options',
  results: (count) =>
    count === 0 ? 'No results' : count === 1 ? '1 result' : `${count} results`,
  remove: (label) => `Remove ${label}`,
  removeAll: 'Remove all',
  removed: (label) => `${label} removed`,
  removedAll: 'All removed',
}

/** @internal */
export const HN_SELECT_TEXTS = new InjectionToken<() => HnSelectTexts>(
  'HN_SELECT_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every `hn-select` and `hn-multi-select` in an app, route or
 * component. Texts that are left out stay in English. Pass a function that reads a signal
 * when the language can change while the app runs.
 */
export function hnProvideSelectTexts(
  texts: Partial<HnSelectTexts> | (() => Partial<HnSelectTexts>),
): Provider {
  return hnProvideTexts(HN_SELECT_TEXTS, ENGLISH, texts)
}
