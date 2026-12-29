import { Component, type Type, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { FormField, form, required } from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { HnField, HnFieldError, HnLabel } from '../field'
import { HnTimeInput } from './index'

const PARTS = [HnField, HnFieldError, HnLabel, HnTimeInput]

interface FormHost {
  value(): string
}

@Component({
  imports: [...PARTS, FormField],
  template: `
    <hn-field>
      <label hnLabel>Time</label>
      <input hnTimeInput [formField]="visit.time" />
      <hn-field-error />
    </hn-field>
  `,
})
class SignalHost implements FormHost {
  private readonly model = signal({ time: '08:05' })
  readonly visit = form(this.model, (path) => required(path.time))
  value = () => this.model().time
}

@Component({
  imports: [...PARTS, ReactiveFormsModule],
  template: `
    <hn-field>
      <label hnLabel>Time</label>
      <input hnTimeInput [formControl]="time" />
      <hn-field-error />
    </hn-field>
  `,
})
class ReactiveHost implements FormHost {
  readonly time = new FormControl('08:05', {
    nonNullable: true,
    validators: Validators.required,
  })
  value = () => this.time.value
}

async function setup(type: Type<FormHost>) {
  const fixture = TestBed.createComponent(type)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  const input = host.querySelector('input') as HTMLInputElement
  return {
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

describe.each(HOSTS)('HnTimeInput with %s', (_, type) => {
  it('shows the time of the form', async () => {
    expect((await setup(type)).input.value).toBe('08:05')
  })

  it.each([
    ['14:30', '14:30'],
    ['9.05', '09:05'],
    ['9 05', '09:05'],
    ['930', '09:30'],
    ['0000', '00:00'],
    ['23:59', '23:59'],
    ['7', '07:00'],
    ['١٤:٣٠', '14:30'],
  ])(
    'understands %j as %j, and tidies it after people leave',
    async (text, value) => {
      const page = await setup(type)
      await page.type(text)
      expect(page.app.value()).toBe(value)
      expect(page.input.value).toBe(text)

      await page.leave()
      expect(page.input.value).toBe(value)
      expect(page.app.value()).toBe(value)
      expect(page.error()).toBe('')
    },
  )

  it.each(['24:00', '12:60', '9:5', 'noon', '2:30 pm', '12345'])(
    'does not guess what %j means',
    async (text) => {
      const page = await setup(type)
      await page.type(text)
      await page.leave()

      expect(page.app.value()).toBe('')
      expect(page.input.value).toBe(text)
      expect(page.error()).toBe('Enter a time, such as 14:30')
    },
  )

  it('is empty when people remove the time', async () => {
    const page = await setup(type)
    await page.type('')
    await page.leave()
    expect(page.app.value()).toBe('')
    expect(page.error()).toBe('Fill in this field')
  })
})
