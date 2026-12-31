'use client'
import '@hieno/styles/input.css'
import '@hieno/tokens/tokens.css'
import { use } from 'react'
import { FieldControl, type FieldControlProps } from '../field/field-control'
import { cx } from '../shared'
import { InputTypeContext } from './input-with-buttons'

export type HnInputProps = FieldControlProps

/** A native text input with the Hieno appearance. Place it in an `HnField`. */
export function HnInput({ className, type, ...props }: HnInputProps) {
  return (
    <FieldControl
      data-slot="input"
      {...props}
      type={use(InputTypeContext) ?? type}
      className={cx('hn-input', className)}
    />
  )
}
