import { useForm } from 'react-hook-form'
import { HnField, HnFieldError, HnLabel } from '@hieno/react/field'
import { HnInput } from '@hieno/react/input'
import { HnPasswordInput } from '@hieno/react/password-input'

export function HookFormPasswordInput() {
  const { formState, register } = useForm({
    defaultValues: { password: '' },
    mode: 'onTouched',
  })
  const error = formState.errors.password

  return (
    <HnField invalid={Boolean(error)}>
      <HnLabel>Password</HnLabel>
      <HnPasswordInput>
        <HnInput
          autoComplete="current-password"
          aria-required
          {...register('password', { required: 'Fill in this field' })}
        />
      </HnPasswordInput>
      <HnFieldError>{error?.message}</HnFieldError>
    </HnField>
  )
}
