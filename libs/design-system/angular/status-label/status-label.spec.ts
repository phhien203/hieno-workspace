import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnStatusLabel, type HnStatusLabelVariant } from './index'

@Component({
  imports: [HnStatusLabel],
  template: `
    <span hnStatusLabel class="mine" [variant]="variant()">
      <svg hnIconStart></svg>
      Approved
    </span>
    <span hnStatusLabel>Draft</span>
  `,
})
class Host {
  readonly variant = signal<HnStatusLabelVariant>('success')
}

it('shows a text with a decorative icon, and passes the variant to the styles', async () => {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const [label, plain] = (
    fixture.nativeElement as HTMLElement
  ).querySelectorAll<HTMLElement>('.hn-status-label')

  expect(label?.textContent?.trim()).toBe('Approved')
  expect(label?.classList).toContain('mine')
  expect(label?.dataset['variant']).toBe('success')
  expect(label?.querySelector('svg')?.parentElement?.ariaHidden).toBe('true')
  expect(plain?.dataset['variant']).toBe('neutral')

  fixture.componentInstance.variant.set('error')
  await fixture.whenStable()
  expect(label?.dataset['variant']).toBe('error')
})
