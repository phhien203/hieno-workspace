import { Controller, useForm } from 'react-hook-form'
import { HnField, HnFieldError, HnLabel } from '@hieno/react/field'
import { HnSelect, type HnSelectOption } from '@hieno/react/select'

const LANGUAGES: HnSelectOption<string>[] = [
  { value: 'fi', label: 'Finnish' },
  { value: 'sv', label: 'Swedish' },
  { value: 'en', label: 'English' },
]

export function HookFormSelect() {
  const { control } = useForm<{ language: string | null }>({
    defaultValues: { language: null },
    mode: 'onTouched',
  })

  return (
    <Controller
      control={control}
      name="language"
      rules={{ required: 'Fill in this field' }}
      render={({ field: { onChange, ...field }, fieldState: { error } }) => (
        <HnField invalid={Boolean(error)}>
          <HnLabel>Language</HnLabel>
          <HnSelect
            {...field}
            options={LANGUAGES}
            onValueChange={onChange}
            aria-required
          />
          <HnFieldError>{error?.message}</HnFieldError>
        </HnField>
      )}
    />
  )
}
