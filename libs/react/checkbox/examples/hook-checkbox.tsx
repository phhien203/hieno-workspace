import { useForm } from 'react-hook-form'
import { HnCheckbox } from '@hieno/react/checkbox'
import { HnField, HnFieldError, HnLabel } from '@hieno/react/field'

export function HookCheckbox() {
  const { formState, register } = useForm({
    defaultValues: { terms: false },
    mode: 'onTouched',
  })
  const error = formState.errors.terms

  return (
    <HnField invalid={Boolean(error)}>
      <HnCheckbox
        aria-required
        {...register('terms', {
          required: 'Accept the terms of use to continue',
        })}
      />
      <HnLabel>I accept the terms of use</HnLabel>
      <HnFieldError>{error?.message}</HnFieldError>
    </HnField>
  )
}
