import { Controller, useForm } from 'react-hook-form'
import { HnField, HnFieldError, HnLabel } from '@hieno/react/field'
import { HnFileInput } from '@hieno/react/file-input'

export function HookFileInput() {
  const { control } = useForm<{ photo: readonly File[] }>({
    defaultValues: { photo: [] },
    mode: 'onTouched',
  })

  return (
    <Controller
      control={control}
      name="photo"
      rules={{ required: 'Fill in this field' }}
      render={({ field: { onChange, ...field }, fieldState: { error } }) => (
        <HnField invalid={Boolean(error)}>
          <HnLabel>Photo</HnLabel>
          <HnFileInput
            accept="image/*"
            aria-required
            {...field}
            onValueChange={onChange}
          />
          <HnFieldError>{error?.message}</HnFieldError>
        </HnField>
      )}
    />
  )
}
