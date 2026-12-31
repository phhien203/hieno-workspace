import { useForm } from 'react-hook-form'
import { HnField, HnFieldError, HnLabel, HnLegend } from '@hieno/react/field'
import { HnRadioButton } from '@hieno/react/radio-button'
import { HnSelectionGroup } from '@hieno/react/selection-group'

export function HookRadioButtons() {
  const { formState, register } = useForm({
    defaultValues: { delivery: '' },
    mode: 'onTouched',
  })
  const error = formState.errors.delivery
  const delivery = register('delivery', {
    required: 'Choose how you want your order',
  })

  return (
    <HnSelectionGroup aria-required invalid={Boolean(error)}>
      <HnLegend>Delivery</HnLegend>

      <HnField>
        <HnRadioButton value="post" {...delivery} />
        <HnLabel>Post</HnLabel>
      </HnField>

      <HnField>
        <HnRadioButton value="pickup" {...delivery} />
        <HnLabel>Pick up from the library</HnLabel>
      </HnField>

      <HnFieldError>{error?.message}</HnFieldError>
    </HnSelectionGroup>
  )
}
