import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnButtonGroup, type HnButtonGroupOrientation } from './index'

@Component({
  imports: [HnButtonGroup],
  template: `
    <div hnButtonGroup aria-label="Loan" [orientation]="orientation()">
      <button type="button">Renew</button>
      <button type="button">Return</button>
    </div>
  `,
})
class Host {
  readonly orientation = signal<HnButtonGroupOrientation>('horizontal')
}

it('is a group with a name, and passes its direction to the styles', async () => {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const group = (fixture.nativeElement as HTMLElement).querySelector(
    'div',
  ) as HTMLElement

  expect(group.getAttribute('role')).toBe('group')
  expect(group.getAttribute('aria-label')).toBe('Loan')
  expect(group.children).toHaveLength(2)
  expect(group.dataset['orientation']).toBe('horizontal')

  fixture.componentInstance.orientation.set('vertical')
  await fixture.whenStable()
  expect(group.dataset['orientation']).toBe('vertical')
})
