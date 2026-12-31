import { Controller, useForm } from 'react-hook-form'
import { HnField, HnFieldError, HnLabel } from '@hieno/react/field'
import { HnPhoneInput } from '@hieno/react/phone-input'

export function HookFormPhoneInput() {
  const { control } = useForm({
    defaultValues: { phone: '' },
    mode: 'onTouched',
  })

  // Without content, HnFieldError says what is wrong with the text, which the form does not know.
  return (
    <Controller
      control={control}
      name="phone"
      rules={{ required: true }}
      render={({ field: { onChange, ...field }, fieldState }) => (
        <HnField invalid={fieldState.invalid}>
          <HnLabel>Phone number</HnLabel>
          <HnPhoneInput {...field} onValueChange={onChange} required />
          <HnFieldError />
        </HnField>
      )}
    />
  )
}
