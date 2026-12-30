import { Component, type Type, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { FormField, disabled, form, required } from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { HnField, HnFieldError, HnHelperText, HnLabel } from '../field'
import { HnNativeSelect, HnNativeSelectControl } from './index'

const PARTS = [
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnNativeSelect,
  HnNativeSelectControl,
]

interface FormHost {
  value(): string
  setDisabled(): void
}

@Component({
  imports: [...PARTS, FormField],
  template: `
    <hn-field>
      <label hnLabel>Language</label>
      <hn-native-select>
        <select hnNativeSelectControl [formField]="person.language">
          <option value="">Choose a language</option>
          @for (option of options; track option) {
            <option [value]="option">{{ option }}</option>
          }
        </select>
      </hn-native-select>
      <hn-field-error />
      <hn-helper-text>We write in this language</hn-helper-text>
    </hn-field>
  `,
})
class SignalHost implements FormHost {
  private readonly model = signal({ language: 'fi' })
  private readonly off = signal(false)
  readonly options = ['fi', 'sv']
  readonly person = form(this.model, (path) => {
    required(path.language)
    disabled(path.language, { when: () => this.off() })
  })
  value = () => this.model().language
  setDisabled = () => this.off.set(true)
}

@Component({
  imports: [...PARTS, ReactiveFormsModule],
  template: `
    <hn-field>
      <label hnLabel>Language</label>
      <hn-native-select>
        <select hnNativeSelectControl [formControl]="language">
          <option value="">Choose a language</option>
          @for (option of options; track option) {
            <option [value]="option">{{ option }}</option>
          }
        </select>
      </hn-native-select>
      <hn-field-error />
      <hn-helper-text>We write in this language</hn-helper-text>
    </hn-field>
  `,
})
class ReactiveHost implements FormHost {
  readonly options = ['fi', 'sv']
  readonly language = new FormControl('fi', {
    nonNullable: true,
    validators: Validators.required,
  })
  value = () => this.language.value
  setDisabled = () => this.language.disable()
}

const HOSTS: [string, Type<FormHost>][] = [
  ['Signal Forms', SignalHost],
  ['Reactive Forms', ReactiveHost],
]

describe.each(HOSTS)('HnNativeSelect with %s', (_, type) => {
  async function setup() {
    const fixture = TestBed.createComponent(type)
    await fixture.whenStable()
    const host = fixture.nativeElement as HTMLElement
    document.body.append(host)
    const select = host.querySelector('select') as HTMLSelectElement
    return {
      app: fixture.componentInstance,
      async choose(value: string) {
        select.value = value
        select.dispatchEvent(new Event('input', { bubbles: true }))
        select.dispatchEvent(new Event('change', { bubbles: true }))
        await fixture.whenStable()
      },
      error: host.querySelector('hn-field-error') as HTMLElement,
      fixture,
      helperText: host.querySelector('hn-helper-text') as HTMLElement,
      select,
    }
  }

  it('is a native select with the label, description and value of the field', async () => {
    const { helperText, select } = await setup()

    expect(select.classList).toContain('hn-input')
    expect(select.labels[0]?.textContent).toBe('Language')
    expect(select.getAttribute('aria-describedby')).toBe(helperText.id)
    expect(select.required || select.ariaRequired === 'true').toBe(true)
    expect(select.value).toBe('fi')
  })

  it('gives the choice to the form', async () => {
    const page = await setup()

    await page.choose('sv')

    expect(page.app.value()).toBe('sv')
  })

  it('shows an error after people leave without a choice', async () => {
    const page = await setup()
    await page.choose('')
    expect(page.error.textContent?.trim()).toBe('')

    page.select.dispatchEvent(new Event('blur'))
    await page.fixture.whenStable()

    expect(page.error.textContent?.trim()).toBe('Fill in this field')
    expect(page.select.getAttribute('aria-invalid')).toBe('true')
  })

  it('follows the disabled state of the form', async () => {
    const page = await setup()

    page.app.setDisabled()
    await page.fixture.whenStable()

    expect(page.select.disabled).toBe(true)
  })
})
