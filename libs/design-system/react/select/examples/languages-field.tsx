import { HnField, HnFieldError, HnLabel } from '@hieno/react/field'
import { HnMultiSelect, type HnSelectOption } from '@hieno/react/select'

const LANGUAGES: HnSelectOption<string>[] = [
  { value: 'fi', label: 'Finnish' },
  { value: 'sv', label: 'Swedish' },
  { value: 'en', label: 'English' },
]

export function LanguagesField() {
  return (
    <HnField
      validate={(values) => (values ? null : 'Choose at least one language')}
    >
      <HnLabel>Languages that you speak</HnLabel>
      <HnMultiSelect
        name="languages"
        placeholder="Choose languages"
        options={LANGUAGES}
      />
      <HnFieldError />
    </HnField>
  )
}
