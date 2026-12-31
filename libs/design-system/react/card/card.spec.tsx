import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'
import { HnCard, HnCardActions, HnCardHeading } from './index'

describe('HnCard', () => {
  it('is plain, without an edge or a shadow, by default', () => {
    const { container } = render(<HnCard />)

    const card = container.firstElementChild as HTMLElement
    expect(card.className).toBe('hn-card hn-surface')
    expect(card.dataset['variant']).toBe('plain')
    expect(card.hasAttribute('data-border')).toBe(false)
    expect(card.hasAttribute('data-raised')).toBe(false)
  })

  it('passes its props to the styles, and the others to the element', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <HnCard
        ref={ref}
        render={<article />}
        variant="primary"
        border
        raised
        className="mine"
        aria-label="Library"
      />,
    )

    const card = screen.getByRole('article', { name: 'Library' })
    expect(ref.current).toBe(card)
    expect(card.className).toBe('hn-card hn-surface mine')
    expect(card.dataset).toMatchObject({
      variant: 'primary',
      border: '',
      raised: '',
    })
  })

  it('has its parts directly inside, with the level that the app chooses', () => {
    const { container } = render(
      <HnCard>
        <HnCardHeading>Library card</HnCardHeading>
        <HnCardHeading render={<h2 />}>Another</HnCardHeading>
        <HnCardActions />
      </HnCard>,
    )

    const parts = [...(container.firstElementChild?.children ?? [])]
    expect(parts.map((part) => [part.tagName, part.className])).toEqual([
      ['H3', 'hn-card-heading'],
      ['H2', 'hn-card-heading'],
      ['DIV', 'hn-card-actions'],
    ])
  })
})
