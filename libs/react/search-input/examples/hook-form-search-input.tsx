import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { HnField, HnLabel } from '@hieno/react/field'
import { HnSearchInput } from '@hieno/react/search-input'

export function HookFormSearchInput() {
  const { control } = useForm({ defaultValues: { query: '' } })
  const [searched, setSearched] = useState('')

  return (
    <>
      <HnField>
        <HnLabel>Search the site</HnLabel>
        <Controller
          control={control}
          name="query"
          render={({ field }) => (
            <HnSearchInput {...field} onSearch={setSearched} />
          )}
        />
      </HnField>
      <p aria-live="polite">{searched && `You searched for ${searched}.`}</p>
    </>
  )
}
