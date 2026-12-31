import { useForm } from 'react-hook-form'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { HnInput } from '@hieno/react/input'

export function HookForm() {
  const { formState, register } = useForm({
    defaultValues: { email: '' },
    mode: 'onTouched',
  })
  const error = formState.errors.email

  return (
    <HnField invalid={Boolean(error)}>
      <HnLabel>Email</HnLabel>
      <HnInput
        type="email"
        autoComplete="email"
        aria-required
        {...register('email', { required: 'Fill in this field' })}
      />
      <HnFieldError>{error?.message}</HnFieldError>
      <HnHelperText>We send the decision to this address.</HnHelperText>
    </HnField>
  )
}
