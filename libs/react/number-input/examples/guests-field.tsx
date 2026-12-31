import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { HnInput } from '@hieno/react/input'
import { HnNumberInput } from '@hieno/react/number-input'

export function GuestsField() {
  return (
    <HnField>
      <HnLabel>Guests</HnLabel>
      <HnNumberInput>
        <HnInput type="number" min={1} max={12} required />
      </HnNumberInput>
      <HnFieldError texts={{ required: 'Enter the number of guests' }} />
      <HnHelperText>The sauna has room for 12 people.</HnHelperText>
    </HnField>
  )
}
