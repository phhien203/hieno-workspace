import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnMarker, HnMarkerIcon } from './index'

@Component({
  imports: [HnMarker, HnMarkerIcon],
  template: `
    <p hnMarker class="mine" [line]="line()">
      Ada joined
      <svg hnMarkerIcon></svg>
    </p>
  `,
})
class Host {
  readonly line = signal(false)
}

it('shows an icon before the text, and lines on request', async () => {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const marker = (fixture.nativeElement as HTMLElement).querySelector(
    'p',
  ) as HTMLElement
  const [icon, text] = marker.children

  expect([...marker.classList].sort()).toEqual(['hn-marker', 'mine'])
  expect(icon?.classList).toContain('hn-marker-icon')
  expect(icon?.getAttribute('aria-hidden')).toBe('true')
  expect(text?.textContent?.trim()).toBe('Ada joined')
  expect(marker.hasAttribute('data-line')).toBe(false)

  fixture.componentInstance.line.set(true)
  await fixture.whenStable()
  expect(marker.hasAttribute('data-line')).toBe(true)
})
