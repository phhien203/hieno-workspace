'use client'
import { createTexts } from '../shared'

/**
 * The built-in texts of `HnDatePicker`. The names of months and days come from the browser, in
 * the language of `HnDateSettingsProvider`.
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

/** Replaces built-in texts of every `HnDatePicker` inside it. */
export const [HnDatePickerTextsProvider, useDatePickerTexts] =
  createTexts<HnDatePickerTexts>({
    open: 'Choose a date',
    close: 'Close',
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    month: 'Month',
    year: 'Year',
  })
