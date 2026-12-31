import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { HnSeparator } from './index'

it('is only decoration by default', () => {
  const { container } = render(<HnSeparator />)

  const line = container.querySelector('hr')
  expect(line?.getAttribute('role')).toBe('none')
  expect(line?.dataset['orientation']).toBe('horizontal')
})

it('has a role and a direction when it has a meaning', () => {
  render(
    <HnSeparator
      render={<span />}
      className="mine"
      decorative={false}
      orientation="vertical"
    />,
  )

  const line = screen.getByRole('separator')
  expect(line.tagName).toBe('SPAN')
  expect(line.className).toBe('hn-separator mine')
  expect(line.getAttribute('aria-orientation')).toBe('vertical')
  expect(line.dataset['orientation']).toBe('vertical')
})

it('does not say that it is horizontal, which screen readers expect', () => {
  render(<HnSeparator decorative={false} />)
  expect(screen.getByRole('separator').hasAttribute('aria-orientation')).toBe(
    false,
  )
})
