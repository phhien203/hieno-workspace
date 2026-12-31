import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/**
 * The built-in texts of `hn-date-picker`. The names of months and days come from the
 * browser, in the language of `hnProvideDateSettings`.
 */
export interface HnDatePickerTexts {
  /** The name of the button that opens the calendar, and of the calendar itself. */
  readonly open: string
  readonly close: string
  readonly previousMonth: string
  readonly nextMonth: string
  readonly month: string
  readonly year: string
}

const ENGLISH: HnDatePickerTexts = {
  open: 'Choose a date',
  close: 'Close',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  month: 'Month',
  year: 'Year',
}

export const HN_DATE_PICKER_TEXTS = new InjectionToken<() => HnDatePickerTexts>(
  'HN_DATE_PICKER_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every `hn-date-picker` in an app, route or component. Texts
 * that are left out stay in English. Pass a function that reads a signal when the language
 * can change while the app runs.
 */
export function hnProvideDatePickerTexts(
  texts: Partial<HnDatePickerTexts> | (() => Partial<HnDatePickerTexts>),
): Provider {
  return hnProvideTexts(HN_DATE_PICKER_TEXTS, ENGLISH, texts)
}
