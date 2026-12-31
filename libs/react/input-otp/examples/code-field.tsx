import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { HnInputOtp } from '@hieno/react/input-otp'

const isComplete = (code: string) =>
  code && code.length < 6 ? 'Enter all 6 digits' : undefined

export function CodeField() {
  return (
    <HnField validate={isComplete}>
      <HnLabel>Code</HnLabel>
      <HnInputOtp name="code" required />
      <HnFieldError texts={{ required: 'Enter the code from the message' }} />
      <HnHelperText>We sent 6 digits to your phone.</HnHelperText>
    </HnField>
  )
}
