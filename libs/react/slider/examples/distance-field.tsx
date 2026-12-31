import { useState } from 'react'
import { HnField, HnHelperText, HnLabel } from '@hieno/react/field'
import { HnSlider } from '@hieno/react/slider'

export function DistanceField() {
  const [distance, setDistance] = useState('20')

  return (
    <HnField>
      <HnLabel>{`Distance: ${distance} km`}</HnLabel>
      <HnSlider
        min={0}
        max={50}
        step={5}
        value={distance}
        onValueChange={setDistance}
        aria-valuetext={`${distance} kilometres`}
      />
      <HnHelperText>Libraries at most this far away.</HnHelperText>
    </HnField>
  )
}
