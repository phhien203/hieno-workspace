import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnField, HnHelperText, HnLabel, HnLegend } from '../field'
import { HnInput } from '../input'
import { HnFieldset } from './index'

@Component({
  imports: [HnField, HnFieldset, HnHelperText, HnInput, HnLabel, HnLegend],
  template: `
    <fieldset hnFieldset [border]="border()" aria-describedby="note">
      <legend hnLegend>Address</legend>
      <hn-helper-text id="group-help">Where you live</hn-helper-text>
      <hn-field>
        <label hnLabel>City</label>
        <input hnInput />
        <hn-helper-text id="city-help">In Finland</hn-helper-text>
      </hn-field>
    </fieldset>
  `,
})
class Host {
  readonly border = signal(false)
}

it('describes the group and its fields separately, and passes its border to the styles', async () => {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  const fieldset = host.querySelector('fieldset')

  expect(fieldset?.classList).toContain('hn-fieldset')
  expect(host.querySelector('legend')?.classList).toContain('hn-legend')
  expect(fieldset?.getAttribute('aria-describedby')).toBe('note group-help')
  expect(host.querySelector('input')?.getAttribute('aria-describedby')).toBe(
    'city-help',
  )
  expect(fieldset?.hasAttribute('data-border')).toBe(false)

  fixture.componentInstance.border.set(true)
  await fixture.whenStable()

  expect(fieldset?.hasAttribute('data-border')).toBe(true)
})
