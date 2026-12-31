'use client'
import { createTexts } from '../shared'

/** The built-in texts of `HnHeader`. */
export interface HnHeaderTexts {
  /** The button that opens the navigation on a small screen. */
  readonly menu: string
  /** The name of the navigation, for screen readers. */
  readonly navigation: string
}

/** Replaces built-in texts of every `HnHeader` inside it. */
export const [HnHeaderTextsProvider, useHeaderTexts] =
  createTexts<HnHeaderTexts>({ menu: 'Menu', navigation: 'Main' })
