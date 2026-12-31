import { useForm } from 'react-hook-form'
import { HnField, HnFieldError, HnLabel } from '@hieno/react/field'
import { HnInput } from '@hieno/react/input'
import { HnNumberInput } from '@hieno/react/number-input'

export function HookFormNumberInput() {
  const { formState, register } = useForm<{ guests: number | null }>({
    defaultValues: { guests: null },
    mode: 'onTouched',
  })
  const error = formState.errors.guests

  return (
    <HnField invalid={Boolean(error)}>
      <HnLabel>Guests</HnLabel>
      <HnNumberInput>
        <HnInput
          type="number"
          min={1}
          max={12}
          aria-required
          {...register('guests', {
            required: 'Fill in this field',
            min: { value: 1, message: 'Enter 1 or more' },
            max: { value: 12, message: 'Enter 12 or less' },
            valueAsNumber: true,
          })}
        />
      </HnNumberInput>
      <HnFieldError>{error?.message}</HnFieldError>
    </HnField>
  )
}
