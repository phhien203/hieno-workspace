import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import {
  HnCard,
  HnCardActions,
  HnCardHeading,
  type HnCardVariant,
} from './index'

@Component({
  imports: [HnCard, HnCardActions, HnCardHeading],
  template: `
    <article
      hnCard
      class="mine"
      [variant]="variant()"
      [border]="border()"
      [raised]="raised()"
    >
      <h3 hnCardHeading>Library card</h3>
      <p>Borrow books.</p>
      <div hnCardActions><button type="button">Apply</button></div>
    </article>
    <div hnCard border raised></div>
  `,
})
class Host {
  readonly variant = signal<HnCardVariant>('plain')
  readonly border = signal(false)
  readonly raised = signal(false)
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  return {
    fixture,
    app: fixture.componentInstance,
    card: host.querySelector('article') as HTMLElement,
    other: host.querySelector('div[hnCard]') as HTMLElement,
  }
}

describe('HnCard', () => {
  it('keeps the element, its content and the classes of the app', async () => {
    const { card } = await setup()

    expect([...card.classList]).toEqual(
      expect.arrayContaining(['hn-card', 'hn-surface', 'mine']),
    )
    expect([...card.children].map(({ tagName }) => tagName)).toEqual([
      'H3',
      'P',
      'DIV',
    ])
    expect(card.querySelector('h3')?.classList).toContain('hn-card-heading')
    expect(card.querySelector('div')?.classList).toContain('hn-card-actions')
  })

  it('is plain, without an edge or a shadow, by default', async () => {
    const { card } = await setup()

    expect(card.dataset['variant']).toBe('plain')
    expect(card.hasAttribute('data-border')).toBe(false)
    expect(card.hasAttribute('data-raised')).toBe(false)
  })

  it('passes its inputs to the styles, also from bare attributes', async () => {
    const { app, card, fixture, other } = await setup()
    expect(other.hasAttribute('data-border')).toBe(true)
    expect(other.hasAttribute('data-raised')).toBe(true)

    app.variant.set('primary')
    app.border.set(true)
    app.raised.set(true)
    await fixture.whenStable()

    expect(card.dataset['variant']).toBe('primary')
    expect(card.hasAttribute('data-border')).toBe(true)
    expect(card.hasAttribute('data-raised')).toBe(true)
  })
})
