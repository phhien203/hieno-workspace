'use client'
import {
  type TextFormat,
  TypedInput,
  type TypedInputProps,
} from '../input/typed-input'

const TIME: TextFormat = {
  problem: { kind: 'time' },
  format: (value) => value,
  parse(text) {
    // The hour alone, or with minutes after a separator or directly after it.
    const match = /^(\d{1,2})(?:\s*[:.\s]\s*(\d{2})|(\d{2}))?$/.exec(text)
    if (!match) return undefined

    const [, hour, separated, joined] = match
    const minute = separated ?? joined ?? '00'
    return Number(hour) < 24 && Number(minute) < 60
      ? `${hour.padStart(2, '0')}:${minute}`
      : undefined
  },
}

export type HnTimeInputProps = TypedInputProps

/**
 * A native input for a time of day on the 24-hour clock. Its value has the form `HH:mm`, such
 * as `09:30`, without a date or time zone. Place it in an `HnField`.
 */
export function HnTimeInput(props: HnTimeInputProps) {
  return (
    <TypedInput
      data-slot="time-input"
      autoComplete="off"
      {...props}
      type="text"
      textFormat={TIME}
    />
  )
}
