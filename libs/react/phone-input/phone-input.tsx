'use client'
import '@hieno/styles/phone-input.css'
import {
  type TextFormat,
  TypedInput,
  type TypedInputProps,
} from '../input/typed-input'
import { cx } from '../shared'

const PHONE: TextFormat = {
  problem: { kind: 'phone' },
  // People group digits in the way that they remember them.
  keepsText: true,
  format: (value) => value,
  parse(text) {
    if (!/^\+?[\d\s().\-/\u2010-\u2015]+$/.test(text)) return undefined

    const number = text.replace(/[^\d+]/g, '')
    // The longest international number has 15 digits (ITU-T E.164), and the shortest
    // numbers, such as 112, have 3.
    const digits = number.replace(/^(\+|00)/, '').length
    return digits >= 3 && digits <= 15 ? number : undefined
  },
}

export type HnPhoneInputProps = TypedInputProps

/**
 * A native input for a phone number. Its value is the number without spaces and other
 * separators, such as `+358401234567`. Place it in an `HnField`.
 */
export function HnPhoneInput({ className, ...props }: HnPhoneInputProps) {
  return (
    <TypedInput
      data-slot="phone-input"
      autoComplete="tel"
      // Phone numbers run from left to right in every language.
      dir="ltr"
      {...props}
      type="tel"
      textFormat={PHONE}
      className={cx('hn-phone-input', className)}
    />
  )
}
