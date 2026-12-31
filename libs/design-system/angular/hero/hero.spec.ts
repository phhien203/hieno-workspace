import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import {
  HnHero,
  HnHeroImage,
  HnHeroInformation,
  type HnHeroLayout,
  HnHeroText,
  HnHeroTitle,
  type HnHeroVariant,
} from './index'

@Component({
  imports: [HnHero, HnHeroImage, HnHeroInformation, HnHeroText, HnHeroTitle],
  template: `
    <section
      hnHero
      [layout]="layout()"
      [variant]="variant()"
      [centered]="centered()"
    >
      <img hnHeroImage alt="" src="data:," />
      <h1 hnHeroTitle>Welcome</h1>
      <p hnHeroText>Everything in one place.</p>
      <a href="#start">Start</a>
      <p hnHeroInformation>Photo: A. Photographer</p>
    </section>
    <div hnHero><h2 hnHeroTitle>Only text</h2></div>
  `,
})
class Host {
  readonly layout = signal<HnHeroLayout>('text')
  readonly variant = signal<HnHeroVariant>('plain')
  readonly centered = signal(false)
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const [hero, plain] = (
    fixture.nativeElement as HTMLElement
  ).querySelectorAll<HTMLElement>('.hn-hero')
  if (!hero || !plain) throw new Error('The host did not render')
  return { app: fixture.componentInstance, fixture, hero, plain }
}

describe('HnHero', () => {
  it('puts the text, image and information in their own places', async () => {
    const { hero } = await setup()
    const text = hero.querySelector('.hn-hero-content')

    expect(text?.querySelector('h1')?.className).toBe('hn-hero-title')
    expect(text?.querySelector('p')?.className).toBe('hn-hero-text')
    expect(text?.querySelector('a')).toBeTruthy()
    expect(text?.querySelector('img')).toBeNull()
    expect(hero.querySelector('.hn-hero-image > img')).toBeTruthy()
    expect(
      hero.querySelector('.hn-hero-information')?.textContent?.trim(),
    ).toBe('Photo: A. Photographer')
  })

  it('leaves the places of missing parts empty', async () => {
    const { plain } = await setup()

    expect(plain.querySelector('.hn-hero-image')?.matches(':empty')).toBe(true)
    expect(plain.querySelector('.hn-hero-information')?.matches(':empty')).toBe(
      true,
    )
  })

  it('passes its inputs to the styles', async () => {
    const { app, fixture, hero } = await setup()
    expect(hero.dataset['layout']).toBe('text')
    expect(hero.dataset['variant']).toBe('plain')
    expect(hero.hasAttribute('data-centered')).toBe(false)

    app.layout.set('image-end')
    app.variant.set('primary')
    app.centered.set(true)
    await fixture.whenStable()

    expect(hero.dataset['layout']).toBe('image-end')
    expect(hero.dataset['variant']).toBe('primary')
    expect(hero.hasAttribute('data-centered')).toBe(true)
  })
})
