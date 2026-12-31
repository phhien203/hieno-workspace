import { useForm } from 'react-hook-form'
import { HnCheckbox } from '@hieno/react/checkbox'
import { HnField, HnFieldError, HnLabel, HnLegend } from '@hieno/react/field'
import { HnSelectionGroup } from '@hieno/react/selection-group'

export function HookGroup() {
  const { formState, register } = useForm<{ languages: string[] }>({
    defaultValues: { languages: [] },
    mode: 'onTouched',
  })
  const error = formState.errors.languages
  const languages = register('languages', {
    required: 'Choose the languages that you speak',
  })

  return (
    <HnSelectionGroup aria-required invalid={Boolean(error)}>
      <HnLegend>Languages</HnLegend>

      <HnField>
        <HnCheckbox value="finnish" {...languages} />
        <HnLabel>Finnish</HnLabel>
      </HnField>

      <HnField>
        <HnCheckbox value="swedish" {...languages} />
        <HnLabel>Swedish</HnLabel>
      </HnField>

      <HnFieldError>{error?.message}</HnFieldError>
    </HnSelectionGroup>
  )
}
