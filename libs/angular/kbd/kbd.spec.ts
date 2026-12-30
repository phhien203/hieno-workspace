import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnKbd } from './index'

@Component({
  imports: [HnKbd],
  template: `<kbd hnKbd class="mine">Enter</kbd>`,
})
class Host {}

it('keeps the native element and its text', async () => {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const key = (fixture.nativeElement as HTMLElement).querySelector('kbd')

  expect(key?.className.split(' ').sort()).toEqual(['hn-kbd', 'mine'])
  expect(key?.textContent).toBe('Enter')
})
