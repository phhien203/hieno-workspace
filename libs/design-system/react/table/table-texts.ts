'use client'
import { createTexts } from '../shared'

/** The built-in texts of a table with selection. Only screen readers use them. */
export interface HnTableTexts {
  /** The name of the checkbox in the header. */
  readonly selectAll: string
  /** The name of the checkbox of a row. `name` is the `rowName` of the row. */
  readonly selectRow: (name: string) => string
}

/** Replaces built-in texts of every `HnTable` inside it. Texts that are left out stay in English. */
export const [HnTableTextsProvider, useTableTexts] = createTexts<HnTableTexts>({
  selectAll: 'Select every row on this page',
  selectRow: (name) => `Select ${name}`,
})
