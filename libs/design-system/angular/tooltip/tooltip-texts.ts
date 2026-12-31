import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/** The built-in texts of `hn-tooltip`. */
export interface HnTooltipTexts {
  /** The name of the button of a tooltip without a `label`. */
  readonly open: string
}

const ENGLISH: HnTooltipTexts = { open: 'More information' }

export const HN_TOOLTIP_TEXTS = new InjectionToken<() => HnTooltipTexts>(
  'HN_TOOLTIP_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every `hn-tooltip` in an app, route or component. Pass a
 * function that reads a signal when the language can change while the app runs.
 */
export function hnProvideTooltipTexts(
  texts: Partial<HnTooltipTexts> | (() => Partial<HnTooltipTexts>),
): Provider {
  return hnProvideTexts(HN_TOOLTIP_TEXTS, ENGLISH, texts)
}
