import { Component, type Type, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms'
import {
  FormField,
  disabled,
  email,
  form,
  readonly,
  required,
  submit,
} from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { HnField, HnFieldError, HnHelperText, HnLabel } from '../field'
import { HnInput } from './index'

const PARTS = [HnField, HnLabel, HnInput, HnHelperText, HnFieldError]

/** What both kinds of form offer to the shared tests. */
interface FormHost {
  value(): string
  setDisabled(disabled: boolean): void
}

@Component({
  imports: [...PARTS, FormField],
  template: `
    <form (submit)="send($event)">
      <hn-field>
        <label hnLabel>Email</label>
        <input hnInput type="email" [formField]="contact.email" />
        <hn-field-error />
        <hn-helper-text>We reply here</hn-helper-text>
      </hn-field>
    </form>
  `,
})
class SignalHost implements FormHost {
  private readonly model = signal({ email: '' })
  private readonly off = signal(false)
  readonly locked = signal(false)
  readonly contact = form(this.model, (path) => {
    required(path.email)
    email(path.email)
    disabled(path.email, { when: () => this.off() })
    readonly(path.email, { when: () => this.locked() })
  })

  value() {
    return this.model().email
  }

  setDisabled(disabled: boolean) {
    this.off.set(disabled)
  }

  send(event: Event) {
    event.preventDefault()
    void submit(this.contact, async () => undefined)
  }
}

@Component({
  imports: [...PARTS, ReactiveFormsModule],
  template: `
    <form [formGroup]="contact">
      <hn-field>
        <label hnLabel>Email</label>
        <input hnInput type="email" formControlName="email" />
        <hn-field-error />
        <hn-helper-text>We reply here</hn-helper-text>
      </hn-field>
    </form>
  `,
})
class ReactiveHost implements FormHost {
  readonly contact = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
  })

  value() {
    return this.contact.controls.email.value
  }

  setDisabled(disabled: boolean) {
    const { email } = this.contact.controls
    if (disabled) email.disable()
    else email.enable()
  }
}

async function setup<T>(type: Type<T>) {
  const fixture = TestBed.createComponent(type)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  const input = host.querySelector('input')
  const error = host.querySelector('hn-field-error')
  if (!input || !error) throw new Error('The host did not render')

  return {
    fixture,
    app: fixture.componentInstance,
    host,
    input,
    error,
    async type(value: string) {
      input.value = value
      input.dispatchEvent(new Event('input', { bubbles: true }))
      await fixture.whenStable()
    },
    async leave() {
      input.dispatchEvent(new Event('focus'))
      input.dispatchEvent(new Event('blur'))
      await fixture.whenStable()
    },
    /** The text that `aria-describedby` points to. */
    description: () =>
      (input.getAttribute('aria-describedby') ?? '')
        .split(' ')
        .map((id) => document.getElementById(id)?.textContent?.trim()),
  }
}

const HOSTS: [string, Type<FormHost>][] = [
  ['Signal Forms', SignalHost],
  ['Reactive Forms', ReactiveHost],
]

describe.each(HOSTS)('HnInput with %s', (_, type) => {
  it('passes the value to the form', async () => {
    const page = await setup(type)

    await page.type('ada@example.com')

    expect(page.app.value()).toBe('ada@example.com')
  })

  it('shows an error only after the person leaves the field', async () => {
    const page = await setup(type)
    await page.type('ada')

    expect(page.error.textContent?.trim()).toBe('')
    expect(page.input.hasAttribute('aria-invalid')).toBe(false)
    expect(page.description()).toEqual(['We reply here'])

    await page.leave()

    const message = 'Enter an email address, such as name@example.com'
    expect(page.error.textContent?.trim()).toBe(message)
    expect(page.input.getAttribute('aria-invalid')).toBe('true')
    expect(page.description()).toEqual(['We reply here', message])
  })

  it('changes and removes the error while the person corrects the value', async () => {
    const page = await setup(type)
    await page.leave()
    expect(page.error.textContent?.trim()).toBe('Fill in this field')

    await page.type('ada')
    expect(page.error.textContent?.trim()).toBe(
      'Enter an email address, such as name@example.com',
    )

    await page.type('ada@example.com')
    expect(page.error.textContent?.trim()).toBe('')
    expect(page.input.hasAttribute('aria-invalid')).toBe(false)
    expect(page.description()).toEqual(['We reply here'])
  })

  it('announces errors from a live region that exists before the error', async () => {
    const page = await setup(type)

    expect(page.error.getAttribute('aria-live')).toBe('polite')
    expect(page.error.getAttribute('aria-atomic')).toBe('true')
  })

  it('shows errors when the person submits the form', async () => {
    const page = await setup(type)

    page.host
      .querySelector('form')
      ?.dispatchEvent(new Event('submit', { cancelable: true }))
    await page.fixture.whenStable()

    expect(page.error.textContent?.trim()).toBe('Fill in this field')
    expect(page.input.getAttribute('aria-invalid')).toBe('true')
  })

  it('tells assistive technology that the field is required', async () => {
    const { input } = await setup(type)

    expect(input.required || input.ariaRequired === 'true').toBe(true)
  })

  it('follows the disabled state of the form', async () => {
    const page = await setup(type)
    await page.leave()

    page.app.setDisabled(true)
    await page.fixture.whenStable()

    expect(page.input.disabled).toBe(true)
    expect(page.error.textContent?.trim()).toBe('')
  })
})

it('follows the read-only state of Signal Forms', async () => {
  const page = await setup(SignalHost)

  page.app.locked.set(true)
  await page.fixture.whenStable()

  expect(page.input.hasAttribute('readonly')).toBe(true)
})

it('follows a Reactive Forms validator that is added and removed', async () => {
  const page = await setup(ReactiveHost)
  const { email } = page.app.contact.controls

  email.removeValidators(Validators.required)
  email.updateValueAndValidity()
  page.fixture.changeDetectorRef.markForCheck()
  await page.fixture.whenStable()

  expect(page.input.hasAttribute('aria-required')).toBe(false)
})
