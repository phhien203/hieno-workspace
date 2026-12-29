import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it, vi } from 'vitest'
import { HnTag, type HnTagSize } from './index'

@Component({
  imports: [HnTag],
  template: `
    <span hnTag [size]="size()"><svg hnIconStart></svg> Music</span>
    <a hnTag href="#music">Music</a>
    <button
      hnTag
      type="button"
      removable
      aria-label="Remove Music"
      (click)="pressed()"
    >
      Music
    </button>
  `,
})
class Host {
  readonly size = signal<HnTagSize>('small')
  readonly pressed = vi.fn()
}

it('keeps the native element, which decides what the tag does', async () => {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  const [text, link, button] = host.querySelectorAll<HTMLElement>('.hn-tag')

  expect(text?.textContent?.trim()).toBe('Music')
  expect(text?.dataset['size']).toBe('small')
  expect(text?.querySelector('svg')?.parentElement?.ariaHidden).toBe('true')
  expect(link?.getAttribute('href')).toBe('#music')
  expect(link?.hasAttribute('data-removable')).toBe(false)
  expect(button?.hasAttribute('data-removable')).toBe(true)
  expect(button?.getAttribute('aria-label')).toBe('Remove Music')

  button?.click()
  expect(fixture.componentInstance.pressed).toHaveBeenCalledTimes(1)

  fixture.componentInstance.size.set('large')
  await fixture.whenStable()
  expect(text?.dataset['size']).toBe('large')
})
