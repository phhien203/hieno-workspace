import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnEmpty, HnEmptyActions, HnEmptyHeading, HnEmptyIcon } from './index'

@Component({
  imports: [HnEmpty, HnEmptyActions, HnEmptyHeading, HnEmptyIcon],
  template: `
    <section hnEmpty class="mine" [border]="border()">
      <svg hnEmptyIcon></svg>
      <h2 hnEmptyHeading>No loans</h2>
      <p>Your loans appear here.</p>
      <div hnEmptyActions><button type="button">Find a book</button></div>
    </section>
    <div hnEmpty border></div>
  `,
})
class Host {
  readonly border = signal(false)
}

it('keeps the elements of the app, and hides the icon from screen readers', async () => {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  const empty = host.querySelector('section') as HTMLElement

  expect(empty.className.split(' ').sort()).toEqual(['hn-empty', 'mine'])
  expect([...empty.children].map((child) => child.classList[0])).toEqual([
    'hn-empty-icon',
    'hn-empty-heading',
    undefined,
    'hn-empty-actions',
  ])
  expect(empty.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  expect(empty.hasAttribute('data-border')).toBe(false)
  expect(host.querySelector('div[hnEmpty]')?.hasAttribute('data-border')).toBe(
    true,
  )

  fixture.componentInstance.border.set(true)
  await fixture.whenStable()
  expect(empty.hasAttribute('data-border')).toBe(true)
})
