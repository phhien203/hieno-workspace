import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnSkeleton, type HnSkeletonShape } from './index'

@Component({
  imports: [HnSkeleton],
  template: `<hn-skeleton [shape]="shape()" />`,
})
class Host {
  readonly shape = signal<HnSkeletonShape>('text')
}

it('is hidden from screen readers, and passes its shape to the styles', async () => {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const skeleton = (fixture.nativeElement as HTMLElement).querySelector(
    'hn-skeleton',
  ) as HTMLElement

  expect(skeleton.getAttribute('aria-hidden')).toBe('true')
  expect(skeleton.dataset['shape']).toBe('text')

  fixture.componentInstance.shape.set('circle')
  await fixture.whenStable()
  expect(skeleton.dataset['shape']).toBe('circle')
})
