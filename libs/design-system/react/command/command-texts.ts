'use client'
import { createTexts } from '../shared'

/** The built-in texts of `HnCommand`. */
export interface HnCommandTexts {
  /** How many commands match what people typed. */
  readonly results: (count: number) => string
}

/** Replaces built-in texts of every `HnCommand` inside it. */
export const [HnCommandTextsProvider, useCommandTexts] =
  createTexts<HnCommandTexts>({
    results: (count) =>
      count === 0
        ? 'No results'
        : count === 1
          ? '1 result'
          : `${count} results`,
  })
