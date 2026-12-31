import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnColumns } from './index'

@Component({
  imports: [HnColumns],
  template: `<ul hnColumns class="mine">
    <li>One</li>
    <li>Two</li>
  </ul>`,
})
class Host {}

it('keeps the element, and its children are the columns', async () => {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const list = (fixture.nativeElement as HTMLElement).querySelector('ul')

  expect(list?.className.split(' ').sort()).toEqual(['hn-columns', 'mine'])
  expect(list?.children).toHaveLength(2)
})
