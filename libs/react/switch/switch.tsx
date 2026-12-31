'use client'
import '@hieno/styles/switch.css'
import '@hieno/tokens/tokens.css'
import type { ComponentProps } from 'react'
import { FieldControl } from '../field/field-control'
import { cx, flag } from '../shared'

export interface HnSwitchProps extends Omit<ComponentProps<'input'>, 'type'> {
  /** Whether the switch is on the same line as its label, at the end of the field. */
  inline?: boolean
  /** Runs when people turn the switch on or off. */
  onCheckedChange?: (checked: boolean) => void
}

/**
 * A native checkbox that works and looks like a switch. Place it in an `HnField`, after its
 * label.
 */
export function HnSwitch({
  inline = false,
  onCheckedChange,
  onChange,
  className,
  ...props
}: HnSwitchProps) {
  return (
    <FieldControl
      data-slot="switch"
      {...props}
      type="checkbox"
      role="switch"
      data-inline={flag(inline)}
      className={cx('hn-switch', className)}
      onChange={(event) => {
        onChange?.(event)
        onCheckedChange?.(event.currentTarget.checked)
      }}
    />
  )
}
