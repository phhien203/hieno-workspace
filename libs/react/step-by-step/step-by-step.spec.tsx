import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { HnStepByStep, HnStepByStepHeading } from './index'

it('is a native list, also for screen readers that ignore a list without marks', () => {
  render(
    <>
      <HnStepByStep start={2}>
        <li>
          <HnStepByStepHeading render={<h3 />}>Apply</HnStepByStepHeading>
        </li>
      </HnStepByStep>
      <HnStepByStep render={<ul />} />
    </>,
  )

  const [numbered, plain] = screen.getAllByRole('list')
  expect(numbered?.localName).toBe('ol')
  expect(numbered?.getAttribute('start')).toBe('2')
  expect(plain?.localName).toBe('ul')
  for (const list of [numbered, plain]) {
    expect(list?.className).toBe('hn-step-by-step')
    expect(list?.getAttribute('role')).toBe('list')
  }
  expect(screen.getByRole('heading', { level: 3 }).className).toBe(
    'hn-step-by-step-heading',
  )
})
