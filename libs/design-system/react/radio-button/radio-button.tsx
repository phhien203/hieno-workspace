'use client'
import '@hieno/styles/radio-button.css'
import '@hieno/tokens/tokens.css'
import type { ComponentProps } from 'react'
import { FieldControl } from '../field/field-control'
import { useGroup } from '../selection-group/group'
import { cx, useIsomorphicLayoutEffect } from '../shared'

export interface HnRadioButtonProps extends Omit<
  ComponentProps<'input'>,
  'type'
> {
  /** The native name. By default all radio buttons in a group have the same one. */
  name?: string
  /** Runs when people choose this option. It does not run when they choose another one. */
  onCheckedChange?: (checked: boolean) => void
}

/**
 * A native radio button with the Hieno appearance. Place each one in its own `HnField`, before
 * its label, and all of them in an `HnSelectionGroup`.
 */
export function HnRadioButton({
  onCheckedChange,
  onChange,
  name,
  required,
  className,
  ...props
}: HnRadioButtonProps) {
  const group = useGroup(props.checked, props.disabled)
  const addRadio = group?.addRadio
  useIsomorphicLayoutEffect(() => addRadio?.(), [addRadio])

  return (
    <FieldControl
      data-slot="radio-button"
      {...props}
      type="radio"
      // Without a name in common, arrow keys do not work and each one is a tab stop.
      name={name ?? group?.radioName}
      // The browser checks this without JavaScript too.
      required={required ?? group?.isRequired}
      className={cx('hn-radio-button', className)}
      onChange={(event) => {
        onChange?.(event)
        onCheckedChange?.(event.currentTarget.checked)
      }}
    />
  )
}
