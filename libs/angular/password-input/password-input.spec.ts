import { Component, type Type, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { FormField, disabled, form, required } from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { HnField, HnFieldError, HnLabel } from '../field'
import { HnInput } from '../input'
import {
  HnPasswordInput,
  type HnPasswordInputTexts,
  hnProvidePasswordInputTexts,
} from './index'

const PARTS = [HnField, HnFieldError, HnInput, HnLabel, HnPasswordInput]

interface FormHost {
  value(): string
  setDisabled(): void
}

@Component({
  imports: [...PARTS, FormField],
  template: `
    <hn-field>
      <label hnLabel>Password</label>
      <hn-password-input>
        <input hnInput type="password" [formField]="login.password" />
      </hn-password-input>
      <hn-field-error />
    </hn-field>
  `,
})
class SignalHost implements FormHost {
  private readonly model = signal({ password: '' })
  private readonly off = signal(false)
  readonly login = form(this.model, (path) => {
    required(path.password)
    disabled(path.password, { when: () => this.off() })
  })
  value = () => this.model().password
  setDisabled = () => this.off.set(true)
}

@Component({
  imports: [...PARTS, ReactiveFormsModule],
  template: `
    <hn-field>
      <label hnLabel>Password</label>
      <hn-password-input>
        <input hnInput type="password" [formControl]="password" />
      </hn-password-input>
      <hn-field-error />
    </hn-field>
  `,
})
class ReactiveHost implements FormHost {
  readonly password = new FormControl('', {
    nonNullable: true,
    validators: Validators.required,
  })
  value = () => this.password.value
  setDisabled = () => this.password.disable()
}

async function setup<T>(type: Type<T>) {
  const fixture = TestBed.createComponent(type)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  return {
    fixture,
    app: fixture.componentInstance,
    host,
    input: host.querySelector('input') as HTMLInputElement,
    button: host.querySelector('button') as HTMLButtonElement,
  }
}

const HOSTS: [string, Type<FormHost>][] = [
  ['Signal Forms', SignalHost],
  ['Reactive Forms', ReactiveHost],
]

describe.each(HOSTS)('HnPasswordInput with %s', (_, type) => {
  it('shows and hides the password, and keeps its value', async () => {
    const { app, button, fixture, input } = await setup(type)
    expect(input.type).toBe('password')
    expect(button.type).toBe('button')
    expect(button.getAttribute('aria-label')).toBe('Show password')
    expect(button.dataset['icon']).toBe('eye')
    input.value = 'secret'
    input.dispatchEvent(new Event('input', { bubbles: true }))

    button.click()
    await fixture.whenStable()
    expect(input.type).toBe('text')
    expect(input.value).toBe('secret')
    expect(button.getAttribute('aria-label')).toBe('Hide password')
    expect(button.dataset['icon']).toBe('eye-off')

    button.click()
    await fixture.whenStable()
    expect(input.type).toBe('password')
    expect(app.value()).toBe('secret')
  })

  it('hides the password when people leave it', async () => {
    const { button, fixture, input } = await setup(type)
    button.focus()
    button.click()
    input.focus()
    await fixture.whenStable()
    expect(input.type).toBe('text')

    input.blur()
    await fixture.whenStable()
    expect(input.type).toBe('password')
  })

  // Safari does not move focus to a button that people press.
  it('moves focus to the button on press, and does not leave the field', async () => {
    const { button, fixture, host, input } = await setup(type)
    input.focus()
    button.click()
    const press = new MouseEvent('mousedown', {
      bubbles: true,
      cancelable: true,
    })
    button.dispatchEvent(press)
    await fixture.whenStable()

    expect(press.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(button)
    expect(input.type).toBe('text')
    expect(host.querySelector('hn-field-error')?.textContent?.trim()).toBe('')
  })

  it('shows an error after people leave the button', async () => {
    const { button, fixture, host } = await setup(type)
    button.focus()
    button.blur()
    await fixture.whenStable()

    expect(host.querySelector('hn-field-error')?.textContent?.trim()).toBe(
      'Fill in this field',
    )
  })

  it('disables its button with the input', async () => {
    const { app, button, fixture } = await setup(type)

    app.setDisabled()
    await fixture.whenStable()

    await expect.poll(() => button.disabled).toBe(true)
  })
})

@Component({
  imports: PARTS,
  template: `<hn-password-input [(revealed)]="revealed" [texts]="texts()">
    <input hnInput type="password" aria-label="Password" />
  </hn-password-input>`,
})
class PlainHost {
  readonly revealed = signal(true)
  readonly texts = signal<Partial<HnPasswordInputTexts>>({})
}

it('can start revealed, and tells the app when it hides the password', async () => {
  const { app, button, fixture, input } = await setup(PlainHost)
  expect(input.type).toBe('text')

  button.click()
  await fixture.whenStable()

  expect(app.revealed()).toBe(false)
  expect(input.type).toBe('password')
})

it('takes texts from a shared provider, and from the component', async () => {
  TestBed.configureTestingModule({
    providers: [
      hnProvidePasswordInputTexts({ show: 'Visa', hide: 'Dölj lösenordet' }),
    ],
  })
  const { app, button, fixture } = await setup(PlainHost)
  expect(button.getAttribute('aria-label')).toBe('Dölj lösenordet')

  app.revealed.set(false)
  app.texts.set({ show: 'Visa lösenordet' })
  await fixture.whenStable()

  expect(button.getAttribute('aria-label')).toBe('Visa lösenordet')
})
