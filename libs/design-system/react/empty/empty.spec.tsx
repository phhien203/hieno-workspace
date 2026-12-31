import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { HnEmpty, HnEmptyActions, HnEmptyHeading, HnEmptyIcon } from './index'

it('has its parts directly inside, and hides the icon from screen readers', () => {
  const { container, rerender } = render(
    <HnEmpty render={<section />} className="mine">
      <HnEmptyIcon>
        <svg />
      </HnEmptyIcon>
      <HnEmptyHeading render={<h3 />}>No loans</HnEmptyHeading>
      <HnEmptyActions />
    </HnEmpty>,
  )

  const empty = container.querySelector('section') as HTMLElement
  expect(empty.className).toBe('hn-empty mine')
  expect(
    [...empty.children].map((part) => [
      part.tagName.toLowerCase(),
      part.getAttribute('class'),
    ]),
  ).toEqual([
    ['svg', 'hn-empty-icon'],
    ['h3', 'hn-empty-heading'],
    ['div', 'hn-empty-actions'],
  ])
  expect(empty.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  expect(empty.hasAttribute('data-border')).toBe(false)

  rerender(<HnEmpty render={<section />} border />)
  expect(empty.hasAttribute('data-border')).toBe(true)
})
