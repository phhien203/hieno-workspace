import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnContainer } from './index'

@Component({
  imports: [HnContainer],
  template: `<main hnContainer class="mine"><p>Content</p></main>`,
})
class Host {}

it('keeps the element, its content and the classes of the app', async () => {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const main = (fixture.nativeElement as HTMLElement).querySelector('main')

  expect(main?.className.split(' ').sort()).toEqual(['hn-container', 'mine'])
  expect(main?.firstElementChild?.tagName).toBe('P')
})
