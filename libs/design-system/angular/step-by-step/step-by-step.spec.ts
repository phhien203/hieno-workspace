import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnStepByStep, HnStepByStepHeading } from './index'

@Component({
  imports: [HnStepByStep, HnStepByStepHeading],
  template: `
    <ol hnStepByStep>
      <li><h3 hnStepByStepHeading>Apply</h3></li>
    </ol>
    <ul hnStepByStep></ul>
  `,
})
class Host {}

it('keeps the native list, also for screen readers that ignore a list without marks', async () => {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement

  for (const list of host.querySelectorAll('ol, ul')) {
    expect(list.className).toBe('hn-step-by-step')
    expect(list.getAttribute('role')).toBe('list')
  }
  expect(host.querySelector('h3')?.className).toBe('hn-step-by-step-heading')
})
