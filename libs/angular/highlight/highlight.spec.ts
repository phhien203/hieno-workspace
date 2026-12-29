import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import {
  HnHighlight,
  HnHighlightReference,
  type HnHighlightSize,
  HnHighlightText,
} from './index'

@Component({
  imports: [HnHighlight, HnHighlightReference, HnHighlightText],
  template: `<figure hnHighlight [size]="size()">
    <blockquote hnHighlightText>Reading is a journey</blockquote>
    <figcaption hnHighlightReference>A librarian</figcaption>
  </figure>`,
})
class Host {
  readonly size = signal<HnHighlightSize>('medium')
}

it('keeps the native elements and passes the size to the styles', async () => {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  const figure = host.querySelector('figure')

  expect(figure?.classList).toContain('hn-highlight')
  expect(figure?.dataset['size']).toBe('medium')
  expect(host.querySelector('blockquote')?.className).toBe('hn-highlight-text')
  expect(host.querySelector('figcaption')?.className).toBe(
    'hn-highlight-reference',
  )

  fixture.componentInstance.size.set('large')
  await fixture.whenStable()
  expect(figure?.dataset['size']).toBe('large')
})
