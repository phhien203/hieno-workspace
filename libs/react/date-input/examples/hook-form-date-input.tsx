import { Controller, useForm } from 'react-hook-form'
import { HnDateInput, HnDatePicker } from '@hieno/react/date-input'
import { HnField, HnFieldError, HnLabel } from '@hieno/react/field'

export function HookFormDateInput() {
  const { control } = useForm({
    defaultValues: { date: '' },
    mode: 'onTouched',
  })

  // Without content, HnFieldError says what is wrong with the text, which the form does not know.
  return (
    <Controller
      control={control}
      name="date"
      rules={{ required: true }}
      render={({ field: { onChange, ...field }, fieldState }) => (
        <HnField invalid={fieldState.invalid}>
          <HnLabel>Date</HnLabel>
          <HnDatePicker>
            <HnDateInput {...field} onValueChange={onChange} required />
          </HnDatePicker>
          <HnFieldError />
        </HnField>
      )}
    />
  )
}
