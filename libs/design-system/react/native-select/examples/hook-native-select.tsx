import { useForm } from 'react-hook-form'
import { HnField, HnFieldError, HnLabel } from '@hieno/react/field'
import { HnNativeSelect } from '@hieno/react/native-select'

export function HookNativeSelect() {
  const { formState, register } = useForm({
    defaultValues: { language: '' },
    mode: 'onTouched',
  })
  const error = formState.errors.language

  return (
    <HnField invalid={Boolean(error)}>
      <HnLabel>Language</HnLabel>
      <HnNativeSelect
        aria-required
        {...register('language', { required: 'Fill in this field' })}
      >
        <option value="">Choose a language</option>
        <option value="fi">Finnish</option>
        <option value="sv">Swedish</option>
      </HnNativeSelect>
      <HnFieldError>{error?.message}</HnFieldError>
    </HnField>
  )
}
