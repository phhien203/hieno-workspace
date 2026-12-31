import {
  HnField,
  HnFieldError,
  HnFieldErrorTextsProvider,
  HnLabel,
} from '@hieno/react/field'
import { HnInput } from '@hieno/react/input'

// For the whole app, place the provider around the app instead. Keep the texts outside the
// component, so that they stay the same object.
const SWEDISH = {
  required: 'Fyll i fältet',
  email: 'Ange en e-postadress, till exempel namn@example.com',
}

export function OwnTexts() {
  return (
    <HnFieldErrorTextsProvider texts={SWEDISH}>
      <div lang="sv" style={{ display: 'grid', gap: '1.5rem' }}>
        <HnField>
          <HnLabel>E-post</HnLabel>
          <HnInput type="email" autoComplete="email" required />
          <HnFieldError />
        </HnField>

        <HnField>
          <HnLabel>Namn</HnLabel>
          <HnInput autoComplete="name" required />
          <HnFieldError texts={{ required: 'Ange ditt namn' }} />
        </HnField>
      </div>
    </HnFieldErrorTextsProvider>
  )
}
