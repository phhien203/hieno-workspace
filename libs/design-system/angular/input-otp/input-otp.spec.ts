import { Component, type Type, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { FormField, disabled, form, minLength } from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { HnField, HnFieldError, HnLabel } from '../field'
import { HnInputOtp } from './index'

const PARTS = [HnField, HnFieldError, HnInputOtp, HnLabel]

interface FormHost {
  value(): string
  set(value: string): void
  setDisabled(): void
}

@Component({
  imports: [...PARTS, FormField],
  template: `
    <hn-field>
      <label hnLabel>Code</label>
      <input hnInputOtp [formField]="login.code" />
      <hn-field-error />
    </hn-field>
  `,
})
class SignalHost implements FormHost {
  private readonly model = signal({ code: '' })
  private readonly off = signal(false)
  readonly login = form(this.model, (path) => {
    minLength(path.code, 6)
    disabled(path.code, { when: () => this.off() })
  })
  value = () => this.model().code
  set = (code: string) => this.model.set({ code })
  setDisabled = () => this.off.set(true)
}

@Component({
  imports: [...PARTS, ReactiveFormsModule],
  template: `
    <hn-field>
      <label hnLabel>Code</label>
      <input hnInputOtp [formControl]="code" />
      <hn-field-error />
    </hn-field>
  `,
})
class ReactiveHost implements FormHost {
  readonly code = new FormControl('', {
    nonNullable: true,
    validators: Validators.minLength(6),
  })
  value = () => this.code.value
  set = (code: string) => this.code.setValue(code)
  setDisabled = () => this.code.disable()
}

const HOSTS: [string, Type<FormHost>][] = [
  ['Signal Forms', SignalHost],
  ['Reactive Forms', ReactiveHost],
]

describe.each(HOSTS)('HnInputOtp with %s', (_, type) => {
  async function setup() {
    const fixture = TestBed.createComponent(type)
    await fixture.whenStable()
    const host = fixture.nativeElement as HTMLElement
    const input = host.querySelector('input') as HTMLInputElement
    return {
      app: fixture.componentInstance,
      error: host.querySelector('hn-field-error') as HTMLElement,
      fixture,
      input,
      async type(text: string) {
        input.value = text
        input.dispatchEvent(new Event('input', { bubbles: true }))
        await fixture.whenStable()
      },
    }
  }

  it('is one native input that phones and browsers can fill in', async () => {
    const { input } = await setup()
    expect(input.labels?.[0]?.textContent).toBe('Code')
    expect(input.type).toBe('text')
    expect(input.autocomplete).toBe('one-time-code')
    expect(input.inputMode).toBe('numeric')
    expect(input.dir).toBe('ltr')
  })

  it('keeps only digits, also from a text that people paste', async () => {
    const { app, input, type } = await setup()
    await type('123 456')
    expect(input.value).toBe('123456')
    expect(app.value()).toBe('123456')

    await type('٤٨٢')
    expect(input.value).toBe('482')

    await type('12a')
    expect(input.value).toBe('12')
    await type('12b')
    expect(input.value).toBe('12')
    await type('12345678')
    expect(app.value()).toBe('123456')
  })

  it('shows the value of the form', async () => {
    const { app, fixture, input } = await setup()
    app.set('987654')
    await fixture.whenStable()
    expect(input.value).toBe('987654')

    app.setDisabled()
    await fixture.whenStable()
    expect(input.disabled).toBe(true)
  })

  it('shows an error after people leave an incomplete code', async () => {
    const { error, fixture, input, type } = await setup()
    await type('123')
    expect(error.textContent?.trim()).toBe('')
    input.dispatchEvent(new Event('blur'))
    await fixture.whenStable()
    expect(error.textContent?.trim()).toBe('Enter at least 6 characters')
    expect(input.getAttribute('aria-invalid')).toBe('true')
  })
})

@Component({
  imports: [HnInputOtp],
  template: `<input hnInputOtp aria-label="Code" letters length="4" />`,
})
class Letters {}

it('can have letters and another length', async () => {
  const fixture = TestBed.createComponent(Letters)
  await fixture.whenStable()
  const input = (fixture.nativeElement as HTMLElement).querySelector(
    'input',
  ) as HTMLInputElement
  expect(input.inputMode).toBe('text')
  expect(input.style.getPropertyValue('--hn-input-otp-length')).toBe('4')

  input.value = 'a1-b2c3'
  input.dispatchEvent(new Event('input', { bubbles: true }))
  await fixture.whenStable()
  expect(input.value).toBe('a1b2')
})
