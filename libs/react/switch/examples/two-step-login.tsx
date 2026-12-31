import { HnField, HnFieldError, HnLabel } from '@hieno/react/field'
import { HnSwitch } from '@hieno/react/switch'

export function TwoStepLogin() {
  return (
    <HnField>
      <HnLabel>Two-step login</HnLabel>
      <HnSwitch name="twoStepLogin" required />
      <HnFieldError
        texts={{ required: 'Administrators have to use two-step login' }}
      />
    </HnField>
  )
}
