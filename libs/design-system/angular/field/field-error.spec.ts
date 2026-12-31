import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import {
  FormControl,
  ReactiveFormsModule,
  type ValidatorFn,
  Validators,
} from '@angular/forms'
import {
  FormField,
  form,
  max,
  maxLength,
  min,
  minLength,
  pattern,
  required,
  validate,
} from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { HnInput } from '../input'
import {
  HnField,
  HnFieldError,
  type HnFieldErrorTexts,
  hnProvideFieldErrorTexts,
} from './index'

@Component({
  imports: [HnField, HnFieldError, HnInput, ReactiveFormsModule],
  template: `
    <hn-field>
      <input hnInput aria-label="Plain" [formControl]="control" />
      <hn-field-error />
    </hn-field>
    <hn-field>
      <input hnInput aria-label="Own texts" [formControl]="control" />
      <hn-field-error [texts]="texts()" />
    </hn-field>
    <hn-field>
      <input hnInput aria-label="Own content" [formControl]="control" />
      <hn-field-error>Ask <a href="#help">our staff</a></hn-field-error>
    </hn-field>
  `,
})
class Host {
  readonly control = new FormControl<string | number>('')
  readonly texts = signal<Partial<HnFieldErrorTexts>>({})
}

async function setup(value: string | number = '', validator?: ValidatorFn) {
  const fixture = TestBed.createComponent(Host)
  const app = fixture.componentInstance
  app.control.setValue(value)
  app.control.setValidators(validator ?? Validators.required)
  app.control.updateValueAndValidity()
  await fixture.whenStable()
  const errors = [
    ...(fixture.nativeElement as HTMLElement).querySelectorAll(
      'hn-field-error',
    ),
  ]
  return {
    fixture,
    app,
    errors,
    texts: () => errors.map((error) => error.textContent?.trim()),
    async leave() {
      app.control.markAsTouched()
      await fixture.whenStable()
    },
  }
}

describe('HnFieldError', () => {
  it.each<[string, string | number, ValidatorFn, string]>([
    ['required', '', Validators.required, 'Fill in this field'],
    ['min', 1, Validators.min(18), 'Enter 18 or more'],
    ['max', 9, Validators.max(5), 'Enter 5 or less'],
    ['minlength', 'ab', Validators.minLength(3), 'Enter at least 3 characters'],
    ['maxlength', 'ab', Validators.maxLength(1), 'Enter at most 1 character'],
    [
      'pattern',
      'ab',
      Validators.pattern(/\d+/),
      'Enter the value in the requested format',
    ],
    ['unknown', 'ab', () => ({ taken: true }), 'Check this field'],
    ['null details', 'ab', () => ({ min: null }), 'Check this field'],
    ['no limit', 'ab', () => ({ minlength: true }), 'Check this field'],
    [
      'empty message',
      'ab',
      () => ({ taken: { message: '' } }),
      'Check this field',
    ],
    [
      'own message',
      'ab',
      () => ({ taken: { message: 'This name is taken' } }),
      'This name is taken',
    ],
  ])(
    'explains the Reactive Forms error: %s',
    async (_, value, validator, text) => {
      const page = await setup(value, validator)
      await page.leave()

      expect(page.texts()[0]).toBe(text)
    },
  )

  it('shows replaced content only while there is an error', async () => {
    const page = await setup()
    expect(page.texts()).toEqual(['', '', ''])

    await page.leave()

    expect(page.texts()[2]).toBe('Ask our staff')
    expect(page.errors[2]?.querySelector('a')).toBeTruthy()
  })

  it('takes texts for one component, and keeps the others', async () => {
    const page = await setup()
    await page.leave()

    page.app.texts.set({ email: 'Virheellinen osoite' })
    await page.fixture.whenStable()
    expect(page.texts()[1]).toBe('Fill in this field')

    page.app.texts.set({ required: 'Täytä tämä kenttä' })
    await page.fixture.whenStable()
    expect(page.texts().slice(0, 2)).toEqual([
      'Fill in this field',
      'Täytä tämä kenttä',
    ])
  })

  it('takes texts from a shared provider, below those of the component', async () => {
    TestBed.configureTestingModule({
      providers: [
        hnProvideFieldErrorTexts({
          required: 'Obligatoire',
          minLength: (length) => `Au moins ${length} caractères`,
        }),
      ],
    })
    const page = await setup()
    await page.leave()
    expect(page.texts().slice(0, 2)).toEqual(['Obligatoire', 'Obligatoire'])

    page.app.texts.set({ required: 'Votre nom manque' })
    await page.fixture.whenStable()
    expect(page.texts()[1]).toBe('Votre nom manque')

    page.app.control.setValidators(Validators.minLength(3))
    page.app.control.setValue('ab')
    await page.fixture.whenStable()
    expect(page.texts()[1]).toBe('Au moins 3 caractères')
  })

  it('follows a language that changes while the app runs', async () => {
    const language = signal('fi')
    TestBed.configureTestingModule({
      providers: [
        hnProvideFieldErrorTexts(() => ({
          required: language() === 'fi' ? 'Täytä tämä kenttä' : 'Fyll i fältet',
        })),
      ],
    })
    const page = await setup()
    await page.leave()
    expect(page.texts()[0]).toBe('Täytä tämä kenttä')

    language.set('sv')
    await page.fixture.whenStable()
    expect(page.texts()[0]).toBe('Fyll i fältet')
  })
})

@Component({
  imports: [HnField, HnFieldError, HnInput, FormField],
  template: `
    @for (item of fields; track $index) {
      <hn-field>
        <input hnInput aria-label="Text" [formField]="item" />
        <hn-field-error />
      </hn-field>
    }
    <hn-field>
      <input hnInput type="number" aria-label="Low" [formField]="tree.low" />
      <hn-field-error />
    </hn-field>
    <hn-field>
      <input hnInput type="number" aria-label="High" [formField]="tree.high" />
      <hn-field-error />
    </hn-field>
  `,
})
class SignalHost {
  readonly tree = form(
    signal({ short: 'ab', long: 'abcd', code: 'x', own: '', low: 1, high: 9 }),
    (path) => {
      minLength(path.short, 3)
      maxLength(path.long, 3)
      pattern(path.code, /^\d+$/)
      required(path.own, { message: 'Enter your name' })
      validate(path.own, () => ({ kind: 'required', message: 'Not shown' }))
      min(path.low, 18)
      max(path.high, 5)
    },
  )
  readonly fields = [
    this.tree.short,
    this.tree.long,
    this.tree.code,
    this.tree.own,
  ]
}

it('explains the first Signal Forms error, and prefers its message', async () => {
  const fixture = TestBed.createComponent(SignalHost)
  fixture.componentInstance.tree().markAsTouched()
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement

  expect(
    [...host.querySelectorAll('hn-field-error')].map((error) =>
      error.textContent?.trim(),
    ),
  ).toEqual([
    'Enter at least 3 characters',
    'Enter at most 3 characters',
    'Enter the value in the requested format',
    'Enter your name',
    'Enter 18 or more',
    'Enter 5 or less',
  ])
})
