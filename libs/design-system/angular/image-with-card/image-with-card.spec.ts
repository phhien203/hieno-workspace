import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnCard } from '../card'
import {
  HnImageWithCard,
  type HnImageWithCardSide,
  type HnImageWithCardLayout,
} from './index'

@Component({
  imports: [HnCard, HnImageWithCard],
  template: `<div hnImageWithCard [layout]="layout()" [side]="side()">
    <img alt="A reading room" src="data:," />
    <div hnCard>Read more</div>
  </div>`,
})
class Host {
  readonly layout = signal<HnImageWithCardLayout>('inside')
  readonly side = signal<HnImageWithCardSide>('start')
}

it('keeps the image and the card, and passes its inputs to the styles', async () => {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  const element = host.querySelector<HTMLElement>('.hn-image-with-card')

  expect(element?.dataset['layout']).toBe('inside')
  expect(element?.dataset['side']).toBe('start')
  expect(element?.querySelector(':scope > img')?.getAttribute('alt')).toBe(
    'A reading room',
  )
  expect(element?.querySelector(':scope > .hn-card')).toBeTruthy()

  fixture.componentInstance.layout.set('split')
  fixture.componentInstance.side.set('end')
  await fixture.whenStable()
  expect(element?.dataset['layout']).toBe('split')
  expect(element?.dataset['side']).toBe('end')
})
