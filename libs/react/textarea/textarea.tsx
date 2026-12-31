'use client'
import '@hieno/styles/input.css'
import '@hieno/styles/textarea.css'
import '@hieno/tokens/tokens.css'
import type { ComponentProps } from 'react'
import { FieldControl, type FieldControlProps } from '../field/field-control'
import { cx } from '../shared'

export interface HnTextareaProps extends ComponentProps<'textarea'> {
  /** Runs when people change the text. */
  onValueChange?: (value: string) => void
}

/** A native text area with the Hieno appearance. Place it in an `HnField`. */
export function HnTextarea({ className, ...props }: HnTextareaProps) {
  return (
    <FieldControl
      data-slot="textarea"
      // The props go to the element in `render`.
      {...(props as FieldControlProps)}
      render={<textarea />}
      className={cx('hn-input hn-textarea', className)}
    />
  )
}
