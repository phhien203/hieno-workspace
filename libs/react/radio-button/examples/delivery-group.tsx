import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnLegend,
} from '@hieno/react/field'
import { HnRadioButton } from '@hieno/react/radio-button'
import { HnSelectionGroup } from '@hieno/react/selection-group'

export function DeliveryGroup() {
  return (
    <HnSelectionGroup name="delivery" required>
      <HnLegend>Delivery</HnLegend>

      <HnField>
        <HnRadioButton value="post" />
        <HnLabel>Post</HnLabel>
        <HnHelperText>Takes three days.</HnHelperText>
      </HnField>

      <HnField>
        <HnRadioButton value="pickup" />
        <HnLabel>Pick up from the library</HnLabel>
      </HnField>

      <HnFieldError texts={{ required: 'Choose how you want your order' }} />
    </HnSelectionGroup>
  )
}
