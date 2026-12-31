import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/** The built-in texts of `hn-command`. */
export interface HnCommandTexts {
  /** How many commands match what people typed. */
  readonly results: (count: number) => string
}

const ENGLISH: HnCommandTexts = {
  results: (count) =>
    count === 0 ? 'No results' : count === 1 ? '1 result' : `${count} results`,
}

export const HN_COMMAND_TEXTS = new InjectionToken<() => HnCommandTexts>(
  'HN_COMMAND_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every `hn-command` in an app, route or component. Pass a
 * function that reads a signal when the language can change while the app runs.
 */
export function hnProvideCommandTexts(
  texts: Partial<HnCommandTexts> | (() => Partial<HnCommandTexts>),
): Provider {
  return hnProvideTexts(HN_COMMAND_TEXTS, ENGLISH, texts)
}
