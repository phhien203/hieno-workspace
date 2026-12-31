import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { HnButtonGroup } from './index'

it('is a group with a name, and passes its direction to the styles', () => {
  const { rerender } = render(
    <HnButtonGroup aria-label="Loan" className="mine">
      <button type="button">Renew</button>
    </HnButtonGroup>,
  )

  const group = screen.getByRole('group', { name: 'Loan' })
  expect(group.className).toBe('hn-button-group mine')
  expect(group.dataset['orientation']).toBe('horizontal')

  rerender(<HnButtonGroup aria-label="Loan" orientation="vertical" />)
  expect(group.dataset['orientation']).toBe('vertical')
})
