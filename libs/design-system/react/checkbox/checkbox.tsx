'use client'
import '@hieno/styles/checkbox.css'
import '@hieno/tokens/tokens.css'
import { type ComponentProps, useRef } from 'react'
import { FieldControl } from '../field/field-control'
import { useGroup } from '../selection-group/group'
import { cx, useIsomorphicLayoutEffect, useMergedRefs } from '../shared'

export interface HnCheckboxProps extends Omit<ComponentProps<'input'>, 'type'> {
  /**
   * Whether some, but not all, of the options that it stands for are selected. It changes only
   * the appearance and what screen readers say.
   */
  indeterminate?: boolean
  /** Runs when people select the checkbox, or clear it. */
  onCheckedChange?: (checked: boolean) => void
}

/**
 * A native checkbox with the Hieno appearance. Place it in an `HnField`, before its label.
 */
export function HnCheckbox({
  indeterminate,
  onCheckedChange,
  onChange,
  name,
  className,
  ref,
  ...props
}: HnCheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const group = useGroup(props.checked, props.disabled)

  // There is no attribute for this state, and the browser ends it when people press.
  useIsomorphicLayoutEffect(() => {
    if (inputRef.current && indeterminate !== undefined) {
      inputRef.current.indeterminate = indeterminate
    }
  })

  return (
    <FieldControl
      data-slot="checkbox"
      {...props}
      ref={useMergedRefs(inputRef, ref)}
      type="checkbox"
      name={name ?? group?.name}
      className={cx('hn-checkbox', className)}
      onChange={(event) => {
        onChange?.(event)
        onCheckedChange?.(event.currentTarget.checked)
      }}
    />
  )
}
