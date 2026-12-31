import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'
import { HnHeading, HnProse, HnText } from './index'

describe('Typography', () => {
  it('has a heading with the size of its element, unless the app sets one', () => {
    const ref = createRef<HTMLHeadingElement>()
    const { rerender } = render(
      <HnHeading ref={ref} className="mine" id="hours">
        Opening hours
      </HnHeading>,
    )
    const heading = screen.getByRole('heading', { level: 2 })
    expect(ref.current).toBe(heading)
    expect(heading.className).toBe('hn-heading mine')
    expect(heading.id).toBe('hours')
    expect(heading.hasAttribute('data-size')).toBe(false)

    rerender(
      <HnHeading render={<h1 />} size="xs">
        Opening hours
      </HnHeading>,
    )
    expect(screen.getByRole('heading', { level: 1 }).dataset['size']).toBe('xs')
  })

  it('passes the size and emphasis of a text to the styles', () => {
    const { rerender } = render(<HnText>Every day</HnText>)
    const text = screen.getByText('Every day')
    expect(text.tagName).toBe('P')
    expect(text.dataset['size']).toBe('medium')
    expect(text.hasAttribute('data-muted')).toBe(false)

    rerender(
      <HnText size="large" muted>
        Every day
      </HnText>,
    )
    expect(text.dataset['size']).toBe('large')
    expect(text.hasAttribute('data-muted')).toBe(true)
  })

  it('leaves the elements of a longer text as they are', () => {
    render(
      <HnProse
        render={<article />}
        dangerouslySetInnerHTML={{ __html: '<h2>Rules</h2>' }}
      />,
    )
    const article = screen.getByRole('article')
    expect(article.className).toBe('hn-prose')
    expect(article.innerHTML).toBe('<h2>Rules</h2>')
  })
})
