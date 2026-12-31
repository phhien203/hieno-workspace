import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { HnHighlight, HnHighlightReference, HnHighlightText } from './index'

it('has native elements, and passes the size to the styles', () => {
  const { container, rerender } = render(
    <HnHighlight className="mine">
      <HnHighlightText>Our own words</HnHighlightText>
      <HnHighlightText render={<blockquote />}>A quote</HnHighlightText>
      <HnHighlightReference>A librarian</HnHighlightReference>
    </HnHighlight>,
  )

  const figure = screen.getByRole('figure')
  expect(figure.className).toBe('hn-highlight mine')
  expect(figure.dataset['size']).toBe('medium')
  expect(container.querySelector('p')?.className).toBe('hn-highlight-text')
  expect(container.querySelector('blockquote')?.className).toBe(
    'hn-highlight-text',
  )
  expect(container.querySelector('figcaption')?.className).toBe(
    'hn-highlight-reference',
  )

  rerender(<HnHighlight size="large" />)
  expect(figure.dataset['size']).toBe('large')
})
