import { Component, type Type, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { FormField, form, maxLength, required } from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { HnField, HnFieldError, HnHelperText, HnLabel } from '../field'
import { HnTextarea } from './index'

const PARTS = [HnField, HnLabel, HnTextarea, HnHelperText, HnFieldError]

@Component({
  imports: [...PARTS, FormField],
  template: `
    <hn-field>
      <label hnLabel>Message</label>
      <textarea hnTextarea rows="4" [formField]="contact.message"></textarea>
      <hn-field-error />
      <hn-helper-text>Do not include personal data</hn-helper-text>
    </hn-field>
  `,
})
class SignalHost {
  private readonly model = signal({ message: '' })
  readonly contact = form(this.model, (path) => {
    required(path.message)
    maxLength(path.message, 5)
  })
  readonly value = () => this.model().message
}

@Component({
  imports: [...PARTS, ReactiveFormsModule],
  template: `
    <hn-field>
      <label hnLabel>Message</label>
      <textarea hnTextarea rows="4" [formControl]="message"></textarea>
      <hn-field-error />
      <hn-helper-text>Do not include personal data</hn-helper-text>
    </hn-field>
  `,
})
class ReactiveHost {
  readonly message = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(5)],
  })
  readonly value = () => this.message.value
}

const HOSTS: [string, Type<{ value(): string }>][] = [
  ['Signal Forms', SignalHost],
  ['Reactive Forms', ReactiveHost],
]

describe.each(HOSTS)('HnTextarea with %s', (_, type) => {
  async function setup() {
    const fixture = TestBed.createComponent(type)
    await fixture.whenStable()
    const host = fixture.nativeElement as HTMLElement
    document.body.append(host)
    const textarea = host.querySelector('textarea') as HTMLTextAreaElement
    const error = host.querySelector('hn-field-error') as HTMLElement
    return { fixture, textarea, error }
  }

  it('is named by its label, and keeps native attributes', async () => {
    const { textarea } = await setup()

    expect(textarea.labels?.[0]?.textContent).toBe('Message')
    expect(textarea.rows).toBe(4)
    expect(textarea.classList).toContain('hn-textarea')
    expect(textarea.required || textarea.ariaRequired === 'true').toBe(true)
  })

  it('passes the value to the form, and shows an error after people leave', async () => {
    const { fixture, textarea, error } = await setup()
    textarea.value = 'Too long'
    textarea.dispatchEvent(new Event('input', { bubbles: true }))
    await fixture.whenStable()
    expect(fixture.componentInstance.value()).toBe('Too long')
    expect(error.textContent?.trim()).toBe('')

    textarea.dispatchEvent(new Event('blur'))
    await fixture.whenStable()

    expect(error.textContent?.trim()).toBe('Enter at most 5 characters')
    expect(textarea.getAttribute('aria-invalid')).toBe('true')
    expect(textarea.getAttribute('aria-describedby')?.split(' ')).toContain(
      error.id,
    )
  })
})
