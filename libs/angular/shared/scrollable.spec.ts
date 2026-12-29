import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnScrollable } from './index'

@Component({
  imports: [HnScrollable],
  template: `<div hnScrollable><p>Content</p></div>`,
})
class Host {}

it('takes focus only when it scrolls, and knows where there is more', async () => {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const area = (fixture.nativeElement as HTMLElement).querySelector(
    'div',
  ) as HTMLElement
  const scroll = async (content: number, position: number) => {
    Object.defineProperties(area, {
      clientWidth: { configurable: true, value: 100 },
      scrollWidth: { configurable: true, value: content },
      scrollLeft: { configurable: true, value: position },
    })
    area.dispatchEvent(new Event('scroll'))
    await fixture.whenStable()
    return [
      area.getAttribute('tabindex'),
      area.hasAttribute('data-scroll-start'),
      area.hasAttribute('data-scroll-end'),
    ]
  }

  expect(await scroll(100, 0)).toEqual([null, false, false])
  expect(await scroll(300, 0)).toEqual(['0', false, true])
  expect(await scroll(300, 80)).toEqual(['0', true, true])
  expect(await scroll(300, 200)).toEqual(['0', true, false])
  // From right to left, the position is negative.
  expect(await scroll(300, -200)).toEqual(['0', true, false])
})
