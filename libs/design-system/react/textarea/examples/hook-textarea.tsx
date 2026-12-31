import { useForm } from 'react-hook-form'
import { HnField, HnFieldError, HnLabel } from '@hieno/react/field'
import { HnTextarea } from '@hieno/react/textarea'

export function HookTextarea() {
  const { formState, register } = useForm({
    defaultValues: { message: '' },
    mode: 'onTouched',
  })
  const error = formState.errors.message

  return (
    <HnField invalid={Boolean(error)}>
      <HnLabel>Feedback</HnLabel>
      <HnTextarea
        rows={4}
        aria-required
        {...register('message', {
          required: 'Fill in this field',
          maxLength: { value: 500, message: 'Write at most 500 characters' },
        })}
      />
      <HnFieldError>{error?.message}</HnFieldError>
    </HnField>
  )
}
