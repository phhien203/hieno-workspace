import { Controller, useForm } from 'react-hook-form'
import { HnField, HnFieldError, HnLabel } from '@hieno/react/field'
import { HnTimeInput } from '@hieno/react/time-input'

export function HookFormTimeInput() {
  const { control } = useForm({
    defaultValues: { time: '' },
    mode: 'onTouched',
  })

  // Without content, HnFieldError says what is wrong with the text, which the form does not know.
  return (
    <Controller
      control={control}
      name="time"
      rules={{ required: true }}
      render={({ field: { onChange, ...field }, fieldState }) => (
        <HnField invalid={fieldState.invalid}>
          <HnLabel>Time</HnLabel>
          <HnTimeInput {...field} onValueChange={onChange} required />
          <HnFieldError />
        </HnField>
      )}
    />
  )
}
