import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnSection, type HnSectionVariant } from './index'

@Component({
  imports: [HnSection],
  template: `<section hnSection aria-labelledby="news" [variant]="variant()">
    <h2 id="news">News</h2>
  </section>`,
})
class Host {
  readonly variant = signal<HnSectionVariant>('plain')
}

it('keeps the element and its attributes, and holds the content', async () => {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const section = (fixture.nativeElement as HTMLElement).querySelector(
    'section',
  )

  expect(section?.classList).toContain('hn-section')
  expect(section?.getAttribute('aria-labelledby')).toBe('news')
  expect(section?.dataset['variant']).toBe('plain')
  expect(section?.querySelector('.hn-section-content > h2')).toBeTruthy()

  fixture.componentInstance.variant.set('secondary')
  await fixture.whenStable()
  expect(section?.dataset['variant']).toBe('secondary')
})
