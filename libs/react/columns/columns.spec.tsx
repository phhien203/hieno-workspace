import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { HnColumns } from './index'

it('can be a list, and its children are the columns', () => {
  render(
    <HnColumns render={<ul />} className="mine">
      <li>One</li>
      <li>Two</li>
    </HnColumns>,
  )

  const list = screen.getByRole('list')
  expect(list.className).toBe('hn-columns mine')
  expect(list.children).toHaveLength(2)
})
