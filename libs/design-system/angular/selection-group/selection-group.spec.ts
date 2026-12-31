import { Component, type Type, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import {
  type AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
} from '@angular/forms'
import { FormField, form, validate } from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { HnCheckbox } from '../checkbox'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnLegend,
} from '../field'
import { HnSelectionGroup, type HnSelectionGroupDirection } from './index'

const PARTS = [
  HnCheckbox,
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnLegend,
  HnSelectionGroup,
]
const MESSAGE = 'Choose at least one language'

@Component({
  imports: [...PARTS, FormField],
  template: `
    <fieldset hnSelectionGroup required [control]="service.languages">
      <legend hnLegend>Languages</legend>
      <hn-field>
        <input
          type="checkbox"
          hnCheckbox
          [formField]="service.languages.finnish"
        />
        <label hnLabel>Finnish</label>
      </hn-field>
      <hn-field>
        <input
          type="checkbox"
          hnCheckbox
          [formField]="service.languages.swedish"
        />
        <label hnLabel>Swedish</label>
      </hn-field>
      <hn-field-error />
    </fieldset>
  `,
})
class SignalHost {
  readonly service = form(
    signal({ languages: { finnish: false, swedish: false } }),
    (path) => {
      validate(path.languages, ({ value }) =>
        value().finnish || value().swedish
          ? undefined
          : { kind: 'none', message: MESSAGE },
      )
    },
  )
  touch = () => this.service.languages().markAsTouched()
}

const atLeastOne = (group: AbstractControl) =>
  Object.values(group.value as Record<string, boolean>).some(Boolean)
    ? null
    : { none: { message: MESSAGE } }

@Component({
  imports: [...PARTS, ReactiveFormsModule],
  template: `
    <fieldset
      hnSelectionGroup
      required
      [formGroup]="languages"
      [control]="languages"
    >
      <legend hnLegend>Languages</legend>
      <hn-field>
        <input type="checkbox" hnCheckbox formControlName="finnish" />
        <label hnLabel>Finnish</label>
      </hn-field>
      <hn-field>
        <input type="checkbox" hnCheckbox formControlName="swedish" />
        <label hnLabel>Swedish</label>
      </hn-field>
      <hn-field-error />
    </fieldset>
  `,
})
class ReactiveHost {
  readonly languages = new FormGroup(
    {
      finnish: new FormControl(false, { nonNullable: true }),
      swedish: new FormControl(false, { nonNullable: true }),
    },
    { validators: atLeastOne },
  )
  touch = () => this.languages.markAllAsTouched()
}

async function setup<T>(type: Type<T>) {
  const fixture = TestBed.createComponent(type)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  const checkboxes = [...host.querySelectorAll('input')]
  return {
    fixture,
    app: fixture.componentInstance,
    checkboxes,
    group: host.querySelector('fieldset') as HTMLFieldSetElement,
    text: () => host.querySelector('hn-field-error')?.textContent?.trim(),
  }
}

const HOSTS: [string, Type<{ touch(): void }>][] = [
  ['Signal Forms', SignalHost],
  ['Reactive Forms', ReactiveHost],
]

describe.each(HOSTS)('HnSelectionGroup of checkboxes with %s', (_, type) => {
  it('waits with the error until people leave the whole group', async () => {
    const { checkboxes, fixture, group, text } = await setup(type)
    const [finnish, swedish] = checkboxes
    finnish?.focus()
    swedish?.focus()
    await fixture.whenStable()
    expect(text()).toBe('')

    swedish?.blur()
    await fixture.whenStable()

    expect(text()).toBe(MESSAGE)
    expect(group.hasAttribute('data-invalid')).toBe(true)
    // ARIA allows these on a radio group only.
    expect(group.hasAttribute('role')).toBe(false)
    expect(group.hasAttribute('aria-invalid')).toBe(false)
    expect(group.hasAttribute('aria-required')).toBe(false)
  })

  it('keeps the error while people return to correct it', async () => {
    const { checkboxes, fixture, text } = await setup(type)
    const [finnish] = checkboxes
    finnish?.focus()
    finnish?.blur()
    finnish?.focus()
    await fixture.whenStable()
    expect(text()).toBe(MESSAGE)

    finnish?.click()
    await fixture.whenStable()
    expect(text()).toBe('')
  })

  it('shows the error when the app marks the form as touched', async () => {
    const { app, fixture, text } = await setup(type)

    app.touch()
    await fixture.whenStable()

    expect(text()).toBe(MESSAGE)
  })
})

@Component({
  imports: PARTS,
  template: `
    <fieldset
      hnSelectionGroup
      aria-describedby="note"
      [direction]="direction()"
      [required]="required()"
    >
      <legend hnLegend>Languages</legend>
      <hn-helper-text id="help">Help</hn-helper-text>
    </fieldset>
  `,
})
class PlainHost {
  readonly direction = signal<HnSelectionGroupDirection>('vertical')
  readonly required = signal(false)
}

it('passes its direction and required state to the styles', async () => {
  const { app, fixture, group } = await setup(PlainHost)
  expect(group.classList).toContain('hn-selection-group')
  expect(group.dataset['direction']).toBe('vertical')
  expect(group.hasAttribute('data-required')).toBe(false)
  expect(group.getAttribute('aria-describedby')).toBe('note help')

  app.direction.set('horizontal')
  app.required.set(true)
  await fixture.whenStable()

  expect(group.dataset['direction']).toBe('horizontal')
  expect(group.hasAttribute('data-required')).toBe(true)
})

it('leaves the error of one option to that option', async () => {
  const { app, fixture, group, text } = await setup(ReactiveHost)
  app.languages.controls.finnish.setValue(true)
  app.languages.controls.swedish.setErrors({ busy: true })
  app.touch()
  await fixture.whenStable()

  expect(app.languages.invalid).toBe(true)
  expect(text()).toBe('')
  expect(group.hasAttribute('data-invalid')).toBe(false)
})

describe('while people press inside the group', () => {
  async function press() {
    const page = await setup(SignalHost)
    const [finnish] = page.checkboxes
    finnish?.focus()
    // The browser takes focus away on press, and gives it to the option on release.
    page.group
      .querySelectorAll('label')[1]
      ?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    finnish?.blur()
    await page.fixture.whenStable()
    return page
  }
  const release = async () => {
    document.dispatchEvent(new MouseEvent('mouseup'))
    await new Promise((resolve) => setTimeout(resolve))
  }

  it('waits with the error when focus returns', async () => {
    const { checkboxes, fixture, text } = await press()
    expect(text()).toBe('')

    checkboxes[1]?.focus()
    await release()
    await fixture.whenStable()
    expect(text()).toBe('')
  })

  it('shows the error when focus does not return', async () => {
    const { fixture, text } = await press()

    await release()
    await fixture.whenStable()
    expect(text()).toBe(MESSAGE)
  })
})
