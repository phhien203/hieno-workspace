import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/** The built-in texts of `hn-chart`. */
export interface HnChartTexts {
  /** What screen readers say after the label. */
  readonly bar: string
  readonly line: string
  /** The button that shows the values in a table. */
  readonly table: string
  /** In the place of a value that is not known. */
  readonly noValue: string
}

const ENGLISH: HnChartTexts = {
  bar: 'Bar chart',
  line: 'Line chart',
  table: 'Values in a table',
  noValue: 'No value',
}

export const HN_CHART_TEXTS = new InjectionToken<() => HnChartTexts>(
  'HN_CHART_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every `hn-chart` in an app, route or component. Texts that are left
 * out stay in English. Pass a function that reads a signal when the language can change while
 * the app runs.
 */
export function hnProvideChartTexts(
  texts: Partial<HnChartTexts> | (() => Partial<HnChartTexts>),
): Provider {
  return hnProvideTexts(HN_CHART_TEXTS, ENGLISH, texts)
}
