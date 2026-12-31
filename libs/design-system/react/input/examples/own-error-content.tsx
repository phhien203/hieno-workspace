import { HnField, HnFieldError, HnLabel } from '@hieno/react/field'
import { HnInput } from '@hieno/react/input'

export function OwnErrorContent() {
  return (
    <HnField>
      <HnLabel>Case number</HnLabel>
      <HnInput pattern="\d{8}" required />
      <HnFieldError>
        {(problem) =>
          problem?.kind === 'required' ? (
            'Enter the case number from your letter.'
          ) : (
            <>
              A case number has 8 digits.{' '}
              <a href="#case-number">See where to find it</a>
            </>
          )
        }
      </HnFieldError>
    </HnField>
  )
}
