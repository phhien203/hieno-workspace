import { HnCheckbox } from '@hieno/react/checkbox'
import { HnField, HnFieldError, HnLabel } from '@hieno/react/field'

export function TermsField() {
  return (
    <HnField>
      <HnCheckbox name="terms" required />
      <HnLabel>I accept the terms of use</HnLabel>
      <HnFieldError
        texts={{ required: 'Accept the terms of use to continue' }}
      />
    </HnField>
  )
}
