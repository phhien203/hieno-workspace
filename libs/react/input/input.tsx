'use client'
import '@hieno/styles/input.css'
import '@hieno/tokens/tokens.css'
import { FieldControl, type FieldControlProps } from '../field/field-control'
import { cx } from '../shared'

export type HnInputProps = FieldControlProps

/** A native text input with the Hieno appearance. Place it in an `HnField`. */
export function HnInput({ className, ...props }: HnInputProps) {
  return (
    <FieldControl
      data-slot="input"
      {...props}
      className={cx('hn-input', className)}
    />
  )
}
