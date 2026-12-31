import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/** The built-in texts of a table with selection. Only screen readers use them. */
export interface HnTableTexts {
  /** The name of the checkbox in the header. */
  readonly selectAll: string
  /** The name of the checkbox of a row. `name` is the `rowName` of the row. */
  readonly selectRow: (name: string) => string
}

const ENGLISH: HnTableTexts = {
  selectAll: 'Select every row on this page',
  selectRow: (name) => `Select ${name}`,
}

export const HN_TABLE_TEXTS = new InjectionToken<() => HnTableTexts>(
  'HN_TABLE_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every `hn-table` in an app, route or component. Texts that are
 * left out stay in English. Pass a function that reads a signal when the language can
 * change while the app runs.
 */
export function hnProvideTableTexts(
  texts: Partial<HnTableTexts> | (() => Partial<HnTableTexts>),
): Provider {
  return hnProvideTexts(HN_TABLE_TEXTS, ENGLISH, texts)
}
