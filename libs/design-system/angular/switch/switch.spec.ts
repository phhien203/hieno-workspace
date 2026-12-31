import { Component, type Type, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, ReactiveFormsModule } from '@angular/forms'
import { FormField, form } from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { HnField, HnHelperText, HnLabel } from '../field'
import { HnSwitch } from './index'

const PARTS = [HnField, HnLabel, HnSwitch, HnHelperText]

@Component({
  imports: [...PARTS, FormField],
  template: `
    <hn-field>
      <label hnLabel>Notifications</label>
      <input type="checkbox" hnSwitch inline [formField]="settings.notify" />
      <hn-helper-text>By email</hn-helper-text>
    </hn-field>
  `,
})
class SignalHost {
  private readonly model = signal({ notify: true })
  readonly settings = form(this.model)
  value = () => this.model().notify
}

@Component({
  imports: [...PARTS, ReactiveFormsModule],
  template: `
    <hn-field>
      <label hnLabel>Notifications</label>
      <input type="checkbox" hnSwitch [formControl]="notify" />
      <hn-helper-text>By email</hn-helper-text>
    </hn-field>
  `,
})
class ReactiveHost {
  readonly notify = new FormControl(true, { nonNullable: true })
  value = () => this.notify.value
}

const HOSTS: [string, Type<{ value(): boolean }>, boolean][] = [
  ['Signal Forms', SignalHost, true],
  ['Reactive Forms', ReactiveHost, false],
]

describe.each(HOSTS)('HnSwitch with %s', (_, type, inline) => {
  it('is a native checkbox with the role and state of a switch', async () => {
    const fixture = TestBed.createComponent(type)
    await fixture.whenStable()
    const host = fixture.nativeElement as HTMLElement
    document.body.append(host)
    const control = host.querySelector('input') as HTMLInputElement

    expect(control.getAttribute('role')).toBe('switch')
    expect(control.labels?.[0]?.textContent).toBe('Notifications')
    expect(control.getAttribute('aria-describedby')).toBe(
      host.querySelector('hn-helper-text')?.id,
    )
    expect(control.checked).toBe(true)
    expect(control.hasAttribute('data-inline')).toBe(inline)

    control.labels?.[0]?.click()
    await fixture.whenStable()

    expect(control.checked).toBe(false)
    expect(fixture.componentInstance.value()).toBe(false)
  })
})
