import { Component, type Type, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import {
  FormField,
  disabled,
  form,
  readonly,
  required,
} from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { HnField, HnFieldError, HnLabel } from '../field'
import { HnPhoneInput } from './index'

const PARTS = [HnField, HnFieldError, HnLabel, HnPhoneInput]

interface FormHost {
  value(): string
  setValue(value: string): void
  isValid(): boolean
  setDisabled(): void
}

@Component({
  imports: [...PARTS, FormField],
  template: `
    <hn-field>
      <label hnLabel>Phone</label>
      <input hnPhoneInput [formField]="contact.phone" />
      <hn-field-error />
    </hn-field>
  `,
})
class SignalHost implements FormHost {
  private readonly model = signal({ phone: '' })
  private readonly off = signal(false)
  readonly locked = signal(false)
  readonly contact = form(this.model, (path) => {
    required(path.phone)
    disabled(path.phone, { when: () => this.off() })
    readonly(path.phone, { when: () => this.locked() })
  })
  value = () => this.model().phone
  setValue = (phone: string) => this.model.set({ phone })
  isValid = () => this.contact().valid()
  setDisabled = () => this.off.set(true)
}

@Component({
  imports: [...PARTS, ReactiveFormsModule],
  template: `
    <hn-field>
      <label hnLabel>Phone</label>
      <input hnPhoneInput [formControl]="phone" />
      <hn-field-error />
    </hn-field>
  `,
})
class ReactiveHost implements FormHost {
  readonly phone = new FormControl('', {
    nonNullable: true,
    validators: Validators.required,
  })
  value = () => this.phone.value
  setValue = (phone: string) => this.phone.setValue(phone)
  isValid = () => this.phone.valid
  setDisabled = () => this.phone.disable()
}

async function setup<T>(type: Type<T>) {
  const fixture = TestBed.createComponent(type)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  const input = host.querySelector('input') as HTMLInputElement
  return {
    fixture,
    app: fixture.componentInstance,
    input,
    error: () => host.querySelector('hn-field-error')?.textContent?.trim(),
    async type(text: string) {
      input.value = text
      input.dispatchEvent(new Event('input', { bubbles: true }))
      await fixture.whenStable()
    },
    async leave() {
      input.focus()
      input.blur()
      await fixture.whenStable()
    },
  }
}

const HOSTS: [string, Type<FormHost>][] = [
  ['Signal Forms', SignalHost],
  ['Reactive Forms', ReactiveHost],
]

describe.each(HOSTS)('HnPhoneInput with %s', (_, type) => {
  it('gives the form only the digits, and keeps the text as typed', async () => {
    const page = await setup(type)
    await page.type('+358 (0)40-123 45.67')
    await page.leave()

    expect(page.app.value()).toBe('+3580401234567')
    expect(page.app.isValid()).toBe(true)
    expect(page.input.value).toBe('+358 (0)40-123 45.67')
  })

  it('shows the value of the form', async () => {
    const page = await setup(type)
    page.app.setValue('+358401234567')
    await page.fixture.whenStable()

    expect(page.input.value).toBe('+358401234567')
  })

  it.each(['call me', '12', '+358 40 123 4567 8901 2', '358+40123'])(
    'explains that %j is not a phone number, after people leave',
    async (text) => {
      const page = await setup(type)
      await page.type(text)
      expect(page.error()).toBe('')
      expect(page.app.value()).toBe('')
      expect(page.app.isValid()).toBe(false)

      await page.leave()
      expect(page.error()).toBe(
        'Enter a phone number, such as +358 40 123 4567',
      )
      expect(page.input.value).toBe(text)
      expect(page.input.getAttribute('aria-invalid')).toBe('true')

      await page.type('+358 40 123')
      expect(page.error()).toBe('')
      expect(page.app.isValid()).toBe(true)
    },
  )

  it('asks for a missing number', async () => {
    const page = await setup(type)
    await page.leave()
    expect(page.error()).toBe('Fill in this field')
  })

  it('takes the states of the form', async () => {
    const page = await setup(type)
    expect(page.input.required).toBe(true)

    page.app.setDisabled()
    await page.fixture.whenStable()
    expect(page.input.disabled).toBe(true)
  })
})

it('follows the readonly rule of Signal Forms', async () => {
  const page = await setup(SignalHost)
  page.app.locked.set(true)
  await page.fixture.whenStable()
  expect(page.input.readOnly).toBe(true)
})

@Component({
  imports: [HnPhoneInput],
  template: `
    <input hnPhoneInput aria-label="Phone" [(value)]="phone" />
    <input hnPhoneInput aria-label="Work" autocomplete="work tel" />
  `,
})
class PlainHost {
  readonly phone = signal('112')
}

it('works without a form, and sets the native attributes for phone numbers', async () => {
  const page = await setup(PlainHost)
  expect(page.input.value).toBe('112')
  expect(page.input.type).toBe('tel')
  expect(page.input.autocomplete).toBe('tel')
  expect(page.input.dir).toBe('ltr')
  const work = page.input.nextElementSibling as HTMLInputElement
  expect(work.autocomplete).toBe('work tel')

  await page.type('050 123')
  expect(page.app.phone()).toBe('050123')
})
