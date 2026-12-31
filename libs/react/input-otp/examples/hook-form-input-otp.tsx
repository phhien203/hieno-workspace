import { useForm } from 'react-hook-form'
import { HnField, HnFieldError, HnLabel } from '@hieno/react/field'
import { HnInputOtp } from '@hieno/react/input-otp'

export function HookFormInputOtp() {
  const { formState, register } = useForm({
    defaultValues: { code: '' },
    mode: 'onTouched',
  })
  const error = formState.errors.code

  return (
    <HnField invalid={Boolean(error)}>
      <HnLabel>Code</HnLabel>
      <HnInputOtp
        aria-required
        {...register('code', {
          required: 'Fill in this field',
          minLength: { value: 6, message: 'Enter all 6 digits' },
        })}
      />
      <HnFieldError>{error?.message}</HnFieldError>
    </HnField>
  )
}
