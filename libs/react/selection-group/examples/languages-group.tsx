import { HnCheckbox } from '@hieno/react/checkbox'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnLegend,
} from '@hieno/react/field'
import { HnSelectionGroup } from '@hieno/react/selection-group'

export function LanguagesGroup() {
  return (
    <HnSelectionGroup name="languages" required>
      <HnLegend>Languages</HnLegend>

      <HnField>
        <HnCheckbox value="finnish" />
        <HnLabel>Finnish</HnLabel>
      </HnField>

      <HnField>
        <HnCheckbox value="swedish" />
        <HnLabel>Swedish</HnLabel>
      </HnField>

      <HnFieldError
        texts={{ required: 'Choose the languages that you speak' }}
      />
      <HnHelperText>Choose at least one.</HnHelperText>
    </HnSelectionGroup>
  )
}
