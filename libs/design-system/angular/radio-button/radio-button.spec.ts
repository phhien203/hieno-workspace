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
  form,
  required,
  submit,
} from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnLegend,
} from '../field'
import { HnSelectionGroup } from '../selection-group'
import { HnRadioButton } from './index'

const PARTS = [
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnLegend,
  HnRadioButton,
  HnSelectionGroup,
]

interface FormHost {
  value(): string
  setDisabled(): void
}

@Component({
  imports: [...PARTS, FormField],
  template: `
    <form (submit)="send($event)">
      <fieldset hnSelectionGroup>
        <legend hnLegend>Delivery</legend>
        <hn-field>
          <input
            type="radio"
            hnRadioButton
            value="post"
            [formField]="order.delivery"
          />
          <label hnLabel>Post</label>
          <hn-helper-text>Takes three days</hn-helper-text>
        </hn-field>
        <hn-field>
          <input
            type="radio"
            hnRadioButton
            value="pickup"
            [formField]="order.delivery"
          />
          <label hnLabel>Pickup</label>
        </hn-field>
        <hn-field-error />
        <hn-helper-text>Both are free</hn-helper-text>
      </fieldset>
    </form>
  `,
})
class SignalHost implements FormHost {
  private readonly model = signal({ delivery: '' })
  private readonly off = signal(false)
  readonly order = form(this.model, (path) => {
    required(path.delivery, { message: 'Choose a delivery' })
    disabled(path.delivery, { when: () => this.off() })
  })
  value = () => this.model().delivery
  setDisabled = () => this.off.set(true)
  send(event: Event) {
    event.preventDefault()
    void submit(this.order, async () => undefined)
  }
}

@Component({
  imports: [...PARTS, ReactiveFormsModule],
  template: `
    <form [formGroup]="order">
      <fieldset hnSelectionGroup>
        <legend hnLegend>Delivery</legend>
        <hn-field>
          <input
            type="radio"
            hnRadioButton
            value="post"
            formControlName="delivery"
          />
          <label hnLabel>Post</label>
          <hn-helper-text>Takes three days</hn-helper-text>
        </hn-field>
        <hn-field>
          <input
            type="radio"
            hnRadioButton
            value="pickup"
            formControlName="delivery"
          />
          <label hnLabel>Pickup</label>
        </hn-field>
        <hn-field-error [texts]="{ required: 'Choose a delivery' }" />
        <hn-helper-text>Both are free</hn-helper-text>
      </fieldset>
    </form>
  `,
})
class ReactiveHost implements FormHost {
  readonly order = new FormGroup({
    delivery: new FormControl('', {
      nonNullable: true,
      validators: Validators.required,
    }),
  })
  value = () => this.order.controls.delivery.value
  setDisabled = () => this.order.controls.delivery.disable()
}

const HOSTS: [string, Type<FormHost>][] = [
  ['Signal Forms', SignalHost],
  ['Reactive Forms', ReactiveHost],
]

describe.each(HOSTS)('HnRadioButton in a group with %s', (_, type) => {
  async function setup() {
    const fixture = TestBed.createComponent(type)
    await fixture.whenStable()
    const host = fixture.nativeElement as HTMLElement
    document.body.append(host)
    const [post, pickup] = host.querySelectorAll('input')
    if (!post || !pickup) throw new Error('The host did not render')
    return {
      fixture,
      app: fixture.componentInstance,
      host,
      post,
      pickup,
      group: host.querySelector('fieldset') as HTMLFieldSetElement,
      error: host.querySelector('hn-field-error') as HTMLElement,
    }
  }

  function description(element: Element) {
    return (element.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map((id) => document.getElementById(id)?.textContent?.trim())
  }

  it('links each option to its own texts, and the group to those of the group', async () => {
    const { group, post, pickup } = await setup()

    expect(post.labels?.[0]?.textContent).toBe('Post')
    expect(pickup.labels?.[0]?.textContent).toBe('Pickup')
    expect(description(post)).toEqual(['Takes three days'])
    expect(pickup.hasAttribute('aria-describedby')).toBe(false)
    expect(description(group)).toEqual(['Both are free'])
    expect(post.name).toBeTruthy()
    expect(post.name).toBe(pickup.name)
  })

  it('is a required radio group', async () => {
    const { group, post } = await setup()

    expect(group.getAttribute('role')).toBe('radiogroup')
    expect(group.getAttribute('aria-required')).toBe('true')
    // ARIA does not allow these on a radio button.
    expect(post.hasAttribute('aria-required')).toBe(false)
    expect(post.hasAttribute('aria-invalid')).toBe(false)
  })

  it('passes the chosen value to the form', async () => {
    const { app, fixture, pickup, post } = await setup()

    pickup.labels?.[0]?.click()
    await fixture.whenStable()

    expect(app.value()).toBe('pickup')
    expect(pickup.checked).toBe(true)
    expect(post.checked).toBe(false)
  })

  it('shows one error for the group after people leave it', async () => {
    const { error, fixture, group, pickup, post } = await setup()
    post.focus()
    await fixture.whenStable()
    expect(error.textContent?.trim()).toBe('')

    post.blur()
    await fixture.whenStable()

    expect(error.textContent?.trim()).toBe('Choose a delivery')
    expect(group.getAttribute('aria-invalid')).toBe('true')
    expect(group.hasAttribute('data-invalid')).toBe(true)
    expect(description(group)).toEqual(['Both are free', 'Choose a delivery'])
    expect(post.hasAttribute('aria-invalid')).toBe(false)

    pickup.click()
    await fixture.whenStable()
    expect(error.textContent?.trim()).toBe('')
    expect(group.hasAttribute('aria-invalid')).toBe(false)
  })

  it('shows the error when people submit the form from inside the group', async () => {
    const { error, fixture, host, post } = await setup()
    post.focus()

    host
      .querySelector('form')
      ?.dispatchEvent(new Event('submit', { cancelable: true }))
    await fixture.whenStable()

    expect(error.textContent?.trim()).toBe('Choose a delivery')
  })

  it('follows the disabled state of the form', async () => {
    const { app, error, fixture, pickup, post } = await setup()
    post.focus()
    post.blur()

    app.setDisabled()
    await fixture.whenStable()

    expect([post.disabled, pickup.disabled]).toEqual([true, true])
    expect(error.textContent?.trim()).toBe('')
  })
})

@Component({
  imports: [...PARTS, ReactiveFormsModule],
  template: `
    @for (control of controls; track $index) {
      <fieldset hnSelectionGroup>
        <legend hnLegend>Group</legend>
        @for (value of ['1', '2']; track value) {
          <hn-field>
            <input
              type="radio"
              hnRadioButton
              [value]="value"
              [formControl]="control"
            />
            <label hnLabel>{{ value }}</label>
          </hn-field>
        }
      </fieldset>
    }
  `,
})
class TwoGroupsHost {
  readonly controls = [new FormControl(''), new FormControl('')]
}

it('keeps two groups of Reactive Forms apart', async () => {
  const fixture = TestBed.createComponent(TwoGroupsHost)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  const radios = [...host.querySelectorAll('input')]

  radios[2]?.click()
  radios[1]?.click()
  await fixture.whenStable()

  expect(radios.map((radio) => radio.checked)).toEqual([
    false,
    true,
    true,
    false,
  ])
})

describe('HnRadioButton in a loop', () => {
  it('works with Signal Forms', async () => {
    @Component({
      imports: [...PARTS, FormField],
      template: `
        <fieldset hnSelectionGroup>
          <legend hnLegend>Delivery</legend>
          @for (option of options; track option) {
            <hn-field>
              <input
                type="radio"
                hnRadioButton
                [formField]="order.delivery"
                [value]="option"
              />
              <label hnLabel>{{ option }}</label>
            </hn-field>
          }
          <hn-field-error />
        </fieldset>
      `,
    })
    class LoopHost {
      readonly options = ['post', 'pickup']
      readonly order = form(signal({ delivery: 'pickup' }), (path) => {
        required(path.delivery)
      })
    }

    const fixture = TestBed.createComponent(LoopHost)
    await fixture.whenStable()
    const host = fixture.nativeElement as HTMLElement
    const group = host.querySelector('fieldset')

    expect(group?.getAttribute('role')).toBe('radiogroup')
    expect(group?.getAttribute('aria-required')).toBe('true')
    expect(
      [...host.querySelectorAll('input')].map(({ checked }) => checked),
    ).toEqual([false, true])
  })
})
