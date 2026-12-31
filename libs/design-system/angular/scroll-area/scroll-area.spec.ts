import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnScrollArea } from './index'

@Component({
  imports: [HnScrollArea],
  template: `<hn-scroll-area aria-label="Terms">Content</hn-scroll-area>`,
})
class Host {}

it('is a region that people can focus, only while it scrolls', async () => {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const area = (fixture.nativeElement as HTMLElement).querySelector(
    'hn-scroll-area',
  ) as HTMLElement
  expect(area.textContent).toBe('Content')
  expect(area.hasAttribute('role')).toBe(false)
  expect(area.hasAttribute('aria-label')).toBe(false)
  expect(area.hasAttribute('tabindex')).toBe(false)

  Object.defineProperty(area, 'scrollHeight', { value: 300 })
  area.dispatchEvent(new Event('scroll'))
  await fixture.whenStable()
  expect(area.getAttribute('role')).toBe('region')
  expect(area.getAttribute('aria-label')).toBe('Terms')
  expect(area.getAttribute('tabindex')).toBe('0')
})
