import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { HnContainer } from './index'

it('can be another element, and keeps the props of the app', () => {
  render(
    <HnContainer render={<main />} className="mine" id="content">
      <p>Content</p>
    </HnContainer>,
  )

  const main = screen.getByRole('main')
  expect(main.className).toBe('hn-container mine')
  expect(main.id).toBe('content')
  expect(main.firstElementChild?.tagName).toBe('P')
})
