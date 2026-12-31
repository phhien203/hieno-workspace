import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { expect, it } from 'vitest'
import { HnSection } from './index'

it('keeps the element and its attributes, and holds the content', () => {
  const ref = createRef<HTMLDivElement>()
  const { rerender } = render(
    <HnSection
      ref={ref}
      render={<section />}
      aria-labelledby="news"
      className="mine"
    >
      <h2 id="news">News</h2>
    </HnSection>,
  )
  const section = screen.getByRole('region', { name: 'News' })
  expect(ref.current).toBe(section)
  expect(section.className).toBe('hn-section hn-surface mine')
  expect(section.dataset['variant']).toBe('plain')
  expect(section.querySelector('.hn-section-content > h2')).toBeTruthy()

  rerender(<HnSection variant="secondary">News</HnSection>)
  const plain = screen.getByText('News').parentElement
  expect(plain?.tagName).toBe('DIV')
  expect(plain?.dataset['variant']).toBe('secondary')
})
