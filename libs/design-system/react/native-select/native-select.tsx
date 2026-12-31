'use client'
import '@hieno/styles/input.css'
import '@hieno/styles/native-select.css'
import '@hieno/tokens/tokens.css'
import type { ComponentProps } from 'react'
import { FieldControl, type FieldControlProps } from '../field/field-control'
import { cx } from '../shared'

export interface HnNativeSelectProps extends Omit<
  ComponentProps<'select'>,
  'multiple' | 'size'
> {
  /** Runs when people choose an option. */
  onValueChange?: (value: string) => void
}

/**
 * A native `<select>` with the Hieno appearance, for one choice. The browser shows the options.
 * Place it in an `HnField`.
 */
export function HnNativeSelect({ className, ...props }: HnNativeSelectProps) {
  return (
    // A <select> cannot have an icon of its own, so this element draws it.
    <div className="hn-native-select">
      <FieldControl
        data-slot="native-select"
        // The props go to the element in `render`.
        {...(props as FieldControlProps)}
        render={<select />}
        className={cx('hn-input', className)}
      />
    </div>
  )
}
