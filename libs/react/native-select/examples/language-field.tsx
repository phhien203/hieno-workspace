import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { HnNativeSelect } from '@hieno/react/native-select'

export function LanguageField() {
  return (
    <HnField>
      <HnLabel>Language</HnLabel>
      <HnNativeSelect name="language" required>
        <option value="">Choose a language</option>
        <option value="fi">Finnish</option>
        <option value="sv">Swedish</option>
        <option value="en">English</option>
      </HnNativeSelect>
      <HnFieldError texts={{ required: 'Choose a language' }} />
      <HnHelperText>We write to you in this language.</HnHelperText>
    </HnField>
  )
}
