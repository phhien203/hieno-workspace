'use client'
import { Field } from '@base-ui/react/field'
import type { PartProps } from '../shared'

export type FieldControlProps = PartProps<Field.Control.Props>

/**
 * What every native control in an `HnField` has in common: its id, and its links and state for
 * assistive technology. `render` makes it another element, such as a `<textarea>`.
 *
 * @internal
 */
export function FieldControl({ onKeyDown, ...props }: FieldControlProps) {
  return (
    <Field.Control
      {...props}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        // Base UI would check the value now, but the field waits until people leave.
        if (event.key === 'Enter') event.preventBaseUIHandler()
      }}
    />
  )
}
