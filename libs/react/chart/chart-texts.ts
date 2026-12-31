'use client'
import { createTexts } from '../shared'

/** The built-in texts of `HnChart`. */
export interface HnChartTexts {
  /** What screen readers say after the label. */
  readonly bar: string
  readonly line: string
  /** The button that shows the values in a table. */
  readonly table: string
  /** In the place of a value that is not known. */
  readonly noValue: string
}

/** Replaces built-in texts of every `HnChart` inside it. */
export const [HnChartTextsProvider, useChartTexts] = createTexts<HnChartTexts>({
  bar: 'Bar chart',
  line: 'Line chart',
  table: 'Values in a table',
  noValue: 'No value',
})
