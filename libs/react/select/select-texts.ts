'use client'
import { createTexts } from '../shared'

/** The built-in texts of `HnSelect` and `HnMultiSelect`. */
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

/** Replaces built-in texts of every `HnSelect` and `HnMultiSelect` inside it. */
export const [HnSelectTextsProvider, useSelectTexts] =
  createTexts<HnSelectTexts>({
    filter: 'Filter the options',
    results: (count) =>
      count === 0
        ? 'No results'
        : count === 1
          ? '1 result'
          : `${count} results`,
    remove: (label) => `Remove ${label}`,
    removeAll: 'Remove all',
    removed: (label) => `${label} removed`,
    removedAll: 'All removed',
  })
