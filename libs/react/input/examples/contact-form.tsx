import { useState } from 'react'
import { HnButton } from '@hieno/react/button'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { HnInput } from '@hieno/react/input'

export function ContactForm() {
  const [sent, setSent] = useState('')

  return (
    <form
      style={{
        display: 'grid',
        fontFamily: 'var(--hn-body-font-family)',
        gap: '1.5rem',
        justifyItems: 'start',
      }}
      // The browser calls this only when every field is right.
      onSubmit={(event) => {
        event.preventDefault()
        setSent(String(new FormData(event.currentTarget).get('name')))
      }}
    >
      <p style={{ margin: 0 }}>Fields marked with * are required.</p>

      <HnField style={{ inlineSize: '100%' }}>
        <HnLabel>Name</HnLabel>
        <HnInput name="name" autoComplete="name" required />
        <HnFieldError texts={{ required: 'Enter your name' }} />
      </HnField>

      <HnField style={{ inlineSize: '100%' }}>
        <HnLabel>Email</HnLabel>
        <HnInput name="email" type="email" autoComplete="email" required />
        <HnFieldError />
        <HnHelperText>We reply to this address.</HnHelperText>
      </HnField>

      <HnField style={{ inlineSize: '100%' }}>
        <HnLabel>Postal code</HnLabel>
        <HnInput
          name="postalCode"
          autoComplete="postal-code"
          inputMode="numeric"
          minLength={5}
        />
        <HnFieldError />
      </HnField>

      <HnButton>Send</HnButton>

      <p role="status" style={{ margin: 0 }}>
        {sent && `Thank you, ${sent}.`}
      </p>
    </form>
  )
}
