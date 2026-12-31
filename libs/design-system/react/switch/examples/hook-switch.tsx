import { useForm } from 'react-hook-form'
import { HnField, HnLabel } from '@hieno/react/field'
import { HnSwitch } from '@hieno/react/switch'

export function HookSwitch() {
  const { register } = useForm({ defaultValues: { notifications: true } })

  return (
    <HnField>
      <HnLabel>Notifications</HnLabel>
      <HnSwitch {...register('notifications')} />
    </HnField>
  )
}
