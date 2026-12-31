'use client'
import '@hieno/styles/input-otp.css'
import '@hieno/tokens/tokens.css'
import type { CSSProperties } from 'react'
import { FieldControl, type FieldControlProps } from '../field/field-control'
import { toAsciiDigits } from '../input/typed-input'
import { cx } from '../shared'

export interface HnInputOtpProps extends Omit<
  FieldControlProps,
  'defaultValue' | 'onValueChange' | 'render' | 'type' | 'value'
> {
  /** How many characters the code has. */
  length?: number
  /** Whether the code can also have the letters A to Z. */
  letters?: boolean
  /** The code, without spaces. It can be incomplete. */
  value?: string
  /** The code at the start, when the app does not control it. */
  defaultValue?: string
  /** Runs when people change the code, also while it is incomplete. */
  onValueChange?: (value: string) => void
}

/**
 * A native input for a code that people get in a message or an app, with a box for each
 * character. Place it in an `HnField`.
 */
export function HnInputOtp({
  length = 6,
  letters = false,
  onValueChange,
  onChange,
  className,
  style,
  ...props
}: HnInputOtpProps) {
  const clean = (text: string) =>
    toAsciiDigits(text)
      .replace(letters ? /[^a-z0-9]/gi : /\D/g, '')
      .slice(0, length)

  return (
    <FieldControl
      data-slot="input-otp"
      autoCapitalize="off"
      autoComplete="one-time-code"
      // A code has the same direction in every language.
      dir="ltr"
      inputMode={letters ? 'text' : 'numeric'}
      spellCheck={false}
      {...props}
      type="text"
      className={cx('hn-input-otp', className)}
      style={{ '--hn-input-otp-length': length, ...style } as CSSProperties}
      onChange={(event) => {
        const input = event.currentTarget as HTMLInputElement
        // Changing the text moves the cursor to its end, so this happens only when it has to.
        const code = clean(input.value)
        if (input.value !== code) {
          const cursor = clean(
            input.value.slice(0, input.selectionStart ?? undefined),
          ).length
          input.value = code
          input.setSelectionRange(cursor, cursor)
        }
        onChange?.(event)
        onValueChange?.(code)
      }}
    />
  )
}
