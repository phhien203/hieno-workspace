'use client'
import '@hieno/styles/fieldset.css'
import '@hieno/tokens/tokens.css'
import { type ComponentProps, useMemo } from 'react'
import { useDescriptions } from '../field/descriptions'
import { ErrorSourceContext } from '../field/field'
import { cx, flag } from '../shared'

export interface HnFieldsetProps extends ComponentProps<'fieldset'> {
  /** Whether the fieldset has a visible edge. */
  border?: boolean
}

/** A native fieldset that holds related fields under one legend. */
export function HnFieldset({
  border = false,
  className,
  children,
  'aria-describedby': ownDescribedBy,
  ...props
}: HnFieldsetProps) {
  const { describe, describedBy } = useDescriptions(ownDescribedBy)
  // It has no error of its own.
  const source = useMemo(
    () => ({ describe, isErrorShown: false, problem: undefined }),
    [describe],
  )
  return (
    <ErrorSourceContext value={source}>
      <fieldset
        {...props}
        data-slot="fieldset"
        data-border={flag(border)}
        aria-describedby={describedBy}
        className={cx('hn-fieldset', className)}
      >
        {children}
      </fieldset>
    </ErrorSourceContext>
  )
}
