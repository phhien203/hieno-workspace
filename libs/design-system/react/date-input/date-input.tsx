'use client'
import { useMemo } from 'react'
import {
  type TextFormat,
  TypedInput,
  type TypedInputProps,
} from '../input/typed-input'
import { readDate, writeDate } from './date'
import { useDateSettings } from './date-settings'

export type HnDateInputProps = TypedInputProps

/**
 * A native input for a date. People see it in the format of the app, such as `31.12.2026`, and
 * its value is `2026-12-31`, without a time or time zone. Place it in an `HnField`, and in an
 * `HnDatePicker` to add a calendar.
 */
export function HnDateInput(props: HnDateInputProps) {
  const { format } = useDateSettings()
  const textFormat = useMemo<TextFormat>(
    () => ({
      problem: { kind: 'date', example: writeDate('2026-12-31', format) },
      parse: (text) => readDate(text, format),
      format: (value) => writeDate(value, format),
    }),
    [format],
  )
  return (
    <TypedInput
      data-slot="date-input"
      autoComplete="off"
      {...props}
      type="text"
      textFormat={textFormat}
    />
  )
}
