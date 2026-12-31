import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { HnStatusLabel } from './index'

it('shows a text with a decorative icon, and passes the variant to the styles', () => {
  const { container, rerender } = render(
    <HnStatusLabel className="mine" iconStart={<svg />}>
      Approved
    </HnStatusLabel>,
  )

  const label = container.firstElementChild as HTMLElement
  expect(label.className).toBe('hn-status-label mine')
  expect(label.textContent).toBe('Approved')
  expect(label.dataset['variant']).toBe('neutral')
  expect(
    label.querySelector('.hn-status-label-icon[aria-hidden=true] > svg'),
  ).toBeTruthy()

  rerender(<HnStatusLabel variant="error">Rejected</HnStatusLabel>)
  expect(label.dataset['variant']).toBe('error')
  expect(label.querySelector('.hn-status-label-icon')).toBeNull()
})
