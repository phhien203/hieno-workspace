import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnSeparator, type HnSeparatorOrientation } from './index'

@Component({
  imports: [HnSeparator],
  template: `
    <hr hnSeparator />
    <div
      hnSeparator
      [decorative]="decorative()"
      [orientation]="orientation()"
    ></div>
  `,
})
class Host {
  readonly decorative = signal(false)
  readonly orientation = signal<HnSeparatorOrientation>('vertical')
}

it('is only decoration, unless the app says that it has a meaning', async () => {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const [line, meaningful] = (
    fixture.nativeElement as HTMLElement
  ).querySelectorAll<HTMLElement>('.hn-separator')

  expect(line?.getAttribute('role')).toBe('none')
  expect(line?.dataset['orientation']).toBe('horizontal')
  expect(meaningful?.getAttribute('role')).toBe('separator')
  expect(meaningful?.getAttribute('aria-orientation')).toBe('vertical')
  expect(meaningful?.dataset['orientation']).toBe('vertical')

  fixture.componentInstance.decorative.set(true)
  fixture.componentInstance.orientation.set('horizontal')
  await fixture.whenStable()
  expect(meaningful?.getAttribute('role')).toBe('none')
  expect(meaningful?.hasAttribute('aria-orientation')).toBe(false)
  expect(meaningful?.dataset['orientation']).toBe('horizontal')
})
