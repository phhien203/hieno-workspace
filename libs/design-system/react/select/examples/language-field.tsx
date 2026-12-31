import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { HnSelect, type HnSelectOption } from '@hieno/react/select'

const LANGUAGES: HnSelectOption<string>[] = [
  { value: 'fi', label: 'Finnish' },
  { value: 'sv', label: 'Swedish' },
  { value: 'en', label: 'English' },
]

export function LanguageField() {
  return (
    <HnField>
      <HnLabel>Language</HnLabel>
      <HnSelect
        name="language"
        placeholder="Choose a language"
        options={LANGUAGES}
        required
      />
      <HnFieldError texts={{ required: 'Choose a language' }} />
      <HnHelperText>We write to you in this language.</HnHelperText>
    </HnField>
  )
}
