import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { HnTimeInput } from '@hieno/react/time-input'

// Times compare as text, because every value has the form HH:mm.
const isOpen = (time: string) =>
  time && (time < '08:00' || time > '16:00')
    ? 'Enter a time from 8:00 to 16:00'
    : undefined

export function VisitTime() {
  return (
    <HnField validate={isOpen}>
      <HnLabel>Time of the visit</HnLabel>
      <HnTimeInput name="time" required />
      <HnFieldError texts={{ required: 'Enter a time' }} />
      <HnHelperText>We are open from 8:00 to 16:00.</HnHelperText>
    </HnField>
  )
}
