import { useState } from 'react'
import { HnField, HnFieldError, HnLabel } from '@hieno/react/field'
import { HnSearchInput } from '@hieno/react/search-input'

const PLACES = ['Oulu', 'Oulainen', 'Outokumpu', 'Tampere', 'Turku']

export function PlaceSearch() {
  const [place, setPlace] = useState('')
  const [searched, setSearched] = useState('')

  // An app can also load these from a server.
  const text = place.toLowerCase()
  const suggestions = text
    ? PLACES.filter((name) => name.toLowerCase().startsWith(text))
    : []

  return (
    <>
      <HnField>
        <HnLabel>Municipality</HnLabel>
        <HnSearchInput
          required
          value={place}
          onValueChange={setPlace}
          suggestions={suggestions}
          onSearch={setSearched}
        />
        <HnFieldError texts={{ required: 'Enter a municipality' }} />
      </HnField>
      <p aria-live="polite">{searched && `You searched for ${searched}.`}</p>
    </>
  )
}
