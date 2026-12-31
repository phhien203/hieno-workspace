'use client'
import { createTexts } from '../shared'

/** The built-in texts of `HnTooltip`. */
export interface HnTooltipTexts {
  /** The name of the button of a tooltip without a `label`. */
  readonly open: string
}

/** Replaces built-in texts of every tooltip inside it. */
export const [HnTooltipTextsProvider, useTooltipTexts] =
  createTexts<HnTooltipTexts>({ open: 'More information' })
