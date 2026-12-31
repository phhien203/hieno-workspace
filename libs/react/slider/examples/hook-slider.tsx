import { useForm } from 'react-hook-form'
import { HnField, HnLabel } from '@hieno/react/field'
import { HnSlider } from '@hieno/react/slider'

export function HookSlider() {
  const { register } = useForm({ defaultValues: { volume: 4 } })

  return (
    <HnField>
      <HnLabel>Volume</HnLabel>
      <HnSlider
        min={0}
        max={10}
        {...register('volume', { valueAsNumber: true })}
      />
    </HnField>
  )
}
