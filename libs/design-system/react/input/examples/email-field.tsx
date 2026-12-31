import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { HnInput } from '@hieno/react/input'

export function EmailField() {
  return (
    <HnField>
      <HnLabel>Email</HnLabel>
      <HnInput type="email" autoComplete="email" required />
      <HnFieldError />
      <HnHelperText>We send the decision to this address.</HnHelperText>
    </HnField>
  )
}
