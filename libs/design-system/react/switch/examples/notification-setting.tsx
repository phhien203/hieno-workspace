import { useState } from 'react'
import { HnField, HnLabel } from '@hieno/react/field'
import { HnSwitch } from '@hieno/react/switch'

export function NotificationSetting() {
  const [isOn, setIsOn] = useState(false)

  return (
    <>
      <HnField>
        <HnLabel>Notifications</HnLabel>
        <HnSwitch checked={isOn} onCheckedChange={setIsOn} />
      </HnField>

      <p style={{ fontFamily: 'var(--hn-body-font-family)' }}>
        {isOn ? 'We tell you about changes.' : 'We do not send you anything.'}
      </p>
    </>
  )
}
