import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { describe, expect, it } from 'vitest'
import { HnField, HnFieldError, HnHelperText, HnLabel } from '../field'
import { HnInput } from './index'

@Component({
  imports: [HnField, HnLabel, HnInput, HnHelperText],
  template: `
    <hn-field>
      <label hnLabel>Name</label>
      <input hnInput class="mine" autocomplete="name" />
      @if (helped()) {
        <hn-helper-text>As in your passport</hn-helper-text>
      }
    </hn-field>
    <hn-field>
      <label hnLabel>Email</label>
      <input
        hnInput
        type="email"
        id="own"
        aria-describedby="note"
        aria-invalid="true"
        aria-required="true"
      />
      <hn-helper-text id="own-help">We reply here</hn-helper-text>
    </hn-field>
    <p id="note">Note</p>
  `,
})
class NativeHost {
  readonly helped = signal(true)
}

async function setup() {
  const fixture = TestBed.createComponent(NativeHost)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  const [name, email] = host.querySelectorAll('input')
  if (!name || !email) throw new Error('The host did not render')
  return { fixture, app: fixture.componentInstance, host, name, email }
}

/** The text that `aria-describedby` points to, in the order of the ids. */
function description(input: Element) {
  return (input.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => input.ownerDocument.getElementById(id)?.textContent?.trim())
}

@Component({
  imports: [HnField, HnFieldError, HnInput, HnLabel, ReactiveFormsModule],
  template: `
    <hn-field>
      <label hnLabel id="own-label" for="own-input">Code</label>
      <input hnInput id="own-input" [formControl]="code" />
      <hn-field-error id="own-error" />
    </hn-field>
  `,
})
class OwnIdsHost {
  readonly code = new FormControl('', Validators.required)
}

it('keeps the ids that the app gives to the label and the error', async () => {
  const fixture = TestBed.createComponent(OwnIdsHost)
  fixture.componentInstance.code.markAsTouched()
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement

  expect(host.querySelector('label')?.id).toBe('own-label')
  expect(host.querySelector('label')?.htmlFor).toBe('own-input')
  expect(host.querySelector('hn-field-error')?.id).toBe('own-error')
  expect(host.querySelector('input')?.getAttribute('aria-describedby')).toBe(
    'own-error',
  )
})

describe('HnInput in a HnField', () => {
  it('is named by its label and described by its helper text', async () => {
    const { host, name, email } = await setup()
    document.body.append(host)

    expect(name.labels?.[0]?.textContent).toBe('Name')
    expect(description(name)).toEqual(['As in your passport'])
    expect(email.labels?.[0]?.textContent).toBe('Email')
    expect(name.id).not.toBe(email.id)
  })

  it('drops the link when the helper text goes away', async () => {
    const { fixture, app, name } = await setup()

    app.helped.set(false)
    await fixture.whenStable()

    expect(name.hasAttribute('aria-describedby')).toBe(false)
  })

  it('keeps the native attributes, ids and descriptions of the app', async () => {
    const { host, name, email } = await setup()
    document.body.append(host)

    expect(name.classList).toContain('mine')
    expect(name.autocomplete).toBe('name')
    expect(email.type).toBe('email')
    expect(email.id).toBe('own')
    expect(description(email)).toEqual(['Note', 'We reply here'])
    expect(email.getAttribute('aria-invalid')).toBe('true')
    expect(email.getAttribute('aria-required')).toBe('true')
  })
})
