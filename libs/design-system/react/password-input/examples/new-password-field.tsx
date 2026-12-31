import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { HnInput } from '@hieno/react/input'
import { HnPasswordInput } from '@hieno/react/password-input'

// The browser ignores minLength for a password that a password manager fills in.
const isLongEnough = (password: string) =>
  password && password.length < 12 ? 'Enter at least 12 characters' : undefined

export function NewPasswordField() {
  return (
    <HnField validate={isLongEnough}>
      <HnLabel>New password</HnLabel>
      <HnPasswordInput>
        <HnInput autoComplete="new-password" required />
      </HnPasswordInput>
      <HnFieldError texts={{ required: 'Enter a password' }} />
      <HnHelperText>Use at least 12 characters.</HnHelperText>
    </HnField>
  )
}
