import { Component, type Type, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { FormField, disabled, form, required } from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { HnField, HnFieldError, HnHelperText, HnLabel } from '../field'
import { HnCheckbox } from './index'

const PARTS = [HnField, HnLabel, HnCheckbox, HnHelperText, HnFieldError]

interface FormHost {
  value(): boolean
  setDisabled(): void
}

@Component({
  imports: [...PARTS, FormField],
  template: `
    <hn-field>
      <input type="checkbox" hnCheckbox [formField]="order.terms" />
      <label hnLabel>I accept the terms</label>
      <hn-field-error />
      <hn-helper-text>Read them first</hn-helper-text>
    </hn-field>
  `,
})
class SignalHost implements FormHost {
  private readonly model = signal({ terms: false })
  private readonly off = signal(false)
  readonly order = form(this.model, (path) => {
    required(path.terms)
    disabled(path.terms, { when: () => this.off() })
  })
  value = () => this.model().terms
  setDisabled = () => this.off.set(true)
}

@Component({
  imports: [...PARTS, ReactiveFormsModule],
  template: `
    <hn-field>
      <input type="checkbox" hnCheckbox [formControl]="terms" />
      <label hnLabel>I accept the terms</label>
      <hn-field-error />
      <hn-helper-text>Read them first</hn-helper-text>
    </hn-field>
  `,
})
class ReactiveHost implements FormHost {
  readonly terms = new FormControl(false, {
    nonNullable: true,
    validators: Validators.requiredTrue,
  })
  value = () => this.terms.value
  setDisabled = () => this.terms.disable()
}

const HOSTS: [string, Type<FormHost>][] = [
  ['Signal Forms', SignalHost],
  ['Reactive Forms', ReactiveHost],
]

async function setup<T>(type: Type<T>) {
  const fixture = TestBed.createComponent(type)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  return {
    fixture,
    app: fixture.componentInstance,
    checkbox: host.querySelector('input') as HTMLInputElement,
    label: host.querySelector('label') as HTMLLabelElement,
    error: host.querySelector('hn-field-error') as HTMLElement,
  }
}

describe.each(HOSTS)('HnCheckbox with %s', (_, type) => {
  it('passes its state to the form when people press the label', async () => {
    const { app, checkbox, fixture, label } = await setup(type)
    expect(checkbox.labels?.[0]).toBe(label)

    label.click()
    await fixture.whenStable()

    expect(checkbox.checked).toBe(true)
    expect(app.value()).toBe(true)
  })

  it('has to be checked when it is required', async () => {
    const { checkbox, error, fixture, label } = await setup(type)
    expect(checkbox.required || checkbox.ariaRequired === 'true').toBe(true)
    expect(checkbox.hasAttribute('aria-invalid')).toBe(false)

    checkbox.dispatchEvent(new Event('blur'))
    await fixture.whenStable()
    expect(error.textContent?.trim()).toBe('Fill in this field')
    expect(checkbox.getAttribute('aria-invalid')).toBe('true')
    expect(checkbox.getAttribute('aria-describedby')?.split(' ')).toContain(
      error.id,
    )

    label.click()
    await fixture.whenStable()
    expect(error.textContent?.trim()).toBe('')
    expect(checkbox.hasAttribute('aria-invalid')).toBe(false)
  })

  it('follows the disabled state of the form', async () => {
    const { app, checkbox, fixture } = await setup(type)

    app.setDisabled()
    await fixture.whenStable()

    expect(checkbox.disabled).toBe(true)
  })
})

@Component({
  imports: PARTS,
  template: `<input
    type="checkbox"
    hnCheckbox
    aria-label="All"
    [indeterminate]="some()"
  />`,
})
class PlainHost {
  readonly some = signal(true)
}

it('takes the native indeterminate state, which a press ends', async () => {
  const { checkbox } = await setup(PlainHost)
  expect(checkbox.indeterminate).toBe(true)
  expect(checkbox.classList).toContain('hn-checkbox')

  checkbox.click()

  expect(checkbox.indeterminate).toBe(false)
  expect(checkbox.checked).toBe(true)
})
