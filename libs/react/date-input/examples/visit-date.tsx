import { HnDateInput, HnDatePicker } from '@hieno/react/date-input'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'

const FIRST = '2024-06-03'
const LAST = '2024-08-30'

// People can type any date. Dates compare as text, because every value has the form YYYY-MM-DD.
const isOpen = (date: string) =>
  date && (date < FIRST || date > LAST)
    ? 'Enter a date from 3.6.2024 to 30.8.2024'
    : undefined

export function VisitDate() {
  return (
    <HnField validate={isOpen}>
      <HnLabel>Date of the visit</HnLabel>
      <HnDatePicker min={FIRST} max={LAST}>
        <HnDateInput name="date" required />
      </HnDatePicker>
      <HnFieldError texts={{ required: 'Enter a date' }} />
      <HnHelperText>Write the date as day.month.year.</HnHelperText>
    </HnField>
  )
}
