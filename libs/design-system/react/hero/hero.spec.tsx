import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { HnHero, HnHeroText, HnHeroTitle } from './index'

describe('HnHero', () => {
  it('puts the text, image and information in their own places', () => {
    const { container } = render(
      <HnHero
        render={<section />}
        image={<img alt="" src="data:," />}
        information="Photo: A. Photographer"
      >
        <HnHeroTitle>Welcome</HnHeroTitle>
        <HnHeroText>Everything in one place.</HnHeroText>
        <a href="#start">Start</a>
      </HnHero>,
    )

    const hero = container.querySelector('section.hn-hero.hn-surface')
    const text = hero?.querySelector('.hn-hero-main > .hn-hero-content')
    expect(text?.querySelector('h1')?.className).toBe('hn-hero-title')
    expect(text?.querySelector('p')?.className).toBe('hn-hero-text')
    expect(text?.querySelector('a')).toBeTruthy()
    expect(text?.querySelector('img')).toBeNull()
    expect(
      hero?.querySelector('.hn-hero-main > .hn-hero-image > img'),
    ).toBeTruthy()
    expect(hero?.querySelector('.hn-hero-information')?.textContent).toBe(
      'Photo: A. Photographer',
    )
  })

  it('leaves the places of missing parts empty, so that the styles hide them', () => {
    const { container } = render(<HnHero>Only text</HnHero>)

    expect(container.querySelector('.hn-hero-image:empty')).toBeTruthy()
    expect(container.querySelector('.hn-hero-information:empty')).toBeTruthy()
  })

  it('passes its props to the styles', () => {
    const { container, rerender } = render(<HnHero />)
    const hero = container.firstElementChild as HTMLElement
    expect(hero.dataset).toMatchObject({ layout: 'text', variant: 'plain' })
    expect(hero.hasAttribute('data-centered')).toBe(false)

    rerender(<HnHero layout="image-end" variant="primary" centered />)
    expect(hero.dataset).toMatchObject({
      layout: 'image-end',
      variant: 'primary',
      centered: '',
    })
  })
})
