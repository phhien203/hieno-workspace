import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { HnField, HnHelperText, HnLabel, HnLegend } from '../field'
import { HnInput } from '../input'
import { HnFieldset } from './index'

it('describes the group and its fields separately, and passes its border to the styles', () => {
  const address = (border: boolean) => (
    <HnFieldset border={border} aria-describedby="note" className="mine">
      <HnLegend>Address</HnLegend>
      <HnHelperText id="group-help">Where you live</HnHelperText>
      <HnField>
        <HnLabel>City</HnLabel>
        <HnInput />
        <HnHelperText id="city-help">In Finland</HnHelperText>
      </HnField>
    </HnFieldset>
  )
  const { rerender } = render(address(false))
  const fieldset = screen.getByRole('group', { name: 'Address' })
  expect(fieldset.className).toBe('hn-fieldset mine')
  expect(fieldset.getAttribute('aria-describedby')).toBe('note group-help')
  expect(screen.getByRole('textbox').getAttribute('aria-describedby')).toBe(
    'city-help',
  )
  expect(fieldset.hasAttribute('data-border')).toBe(false)

  rerender(address(true))
  expect(fieldset.hasAttribute('data-border')).toBe(true)
})
