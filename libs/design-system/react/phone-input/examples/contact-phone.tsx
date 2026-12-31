import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { HnPhoneInput } from '@hieno/react/phone-input'

export function ContactPhone() {
  return (
    <HnField>
      <HnLabel>Phone number</HnLabel>
      <HnPhoneInput name="phone" required />
      <HnFieldError texts={{ required: 'Enter your phone number' }} />
      <HnHelperText>We call you if the delivery is late.</HnHelperText>
    </HnField>
  )
}
