import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/** The built-in texts of `hn-dialog`, `hn-sheet`, `hn-drawer` and `hn-popover`. */
export interface HnDialogTexts {
  /** The name of the button in the corner. */
  readonly close: string
}

const ENGLISH: HnDialogTexts = { close: 'Close' }

/** @internal */
export const HN_DIALOG_TEXTS = new InjectionToken<() => HnDialogTexts>(
  'HN_DIALOG_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every `hn-dialog`, `hn-sheet`, `hn-drawer` and `hn-popover` in
 * an app, route or component. Pass a function that reads a signal when the language can
 * change while the app runs.
 */
export function hnProvideDialogTexts(
  texts: Partial<HnDialogTexts> | (() => Partial<HnDialogTexts>),
): Provider {
  return hnProvideTexts(HN_DIALOG_TEXTS, ENGLISH, texts)
}
