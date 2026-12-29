import { Component, type Type, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import {
  FormField,
  disabled,
  form,
  max,
  min,
  validate,
} from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { HnField, HnFieldError, HnLabel } from '../field'
import { HnInput } from '../input'
import {
  HnNumberInput,
  type HnNumberInputTexts,
  hnProvideNumberInputTexts,
} from './index'

const PARTS = [HnField, HnFieldError, HnInput, HnLabel, HnNumberInput]

interface FormHost {
  value(): number | null
  setDisabled(): void
}

@Component({
  imports: [...PARTS, FormField],
  template: `
    <hn-field>
      <label hnLabel>Guests</label>
      <hn-number-input>
        <input hnInput type="number" step="2" [formField]="booking.guests" />
      </hn-number-input>
      <hn-field-error />
    </hn-field>
  `,
})
class SignalHost implements FormHost {
  private readonly model = signal<{ guests: number | null }>({ guests: 4 })
  private readonly off = signal(false)
  readonly booking = form(this.model, (path) => {
    min(path.guests, 0)
    max(path.guests, 6)
    validate(path.guests, ({ value }) =>
      value() === 6 ? { kind: 'full', message: 'We are full' } : undefined,
    )
    disabled(path.guests, { when: () => this.off() })
  })
  value = () => this.model().guests
  setDisabled = () => this.off.set(true)
}

@Component({
  imports: [...PARTS, ReactiveFormsModule],
  template: `
    <hn-field>
      <label hnLabel>Guests</label>
      <hn-number-input>
        <input
          hnInput
          type="number"
          min="0"
          max="6"
          step="2"
          [formControl]="guests"
        />
      </hn-number-input>
      <hn-field-error />
    </hn-field>
  `,
})
class ReactiveHost implements FormHost {
  readonly guests = new FormControl<number | null>(4, [
    Validators.min(0),
    ({ value }) => (value === 6 ? { full: { message: 'We are full' } } : null),
  ])
  value = () => this.guests.value
  setDisabled = () => this.guests.disable()
}

async function setup<T>(type: Type<T>) {
  const fixture = TestBed.createComponent(type)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  const [decrease, increase] = host.querySelectorAll('button')
  if (!decrease || !increase) throw new Error('The host did not render')
  return {
    fixture,
    app: fixture.componentInstance,
    host,
    input: host.querySelector('input') as HTMLInputElement,
    decrease,
    increase,
    status: () => host.querySelector('[aria-live=polite]')?.textContent?.trim(),
    async press(button: HTMLButtonElement) {
      button.click()
      await fixture.whenStable()
    },
  }
}

const HOSTS: [string, Type<FormHost>][] = [
  ['Signal Forms', SignalHost],
  ['Reactive Forms', ReactiveHost],
]

describe.each(HOSTS)('HnNumberInput with %s', (_, type) => {
  it('is a group with the name of the field', async () => {
    const { host, input, decrease, increase } = await setup(type)
    const group = host.querySelector('hn-number-input')

    expect(group?.getAttribute('role')).toBe('group')
    expect(group?.getAttribute('aria-labelledby')).toBe(
      input.labels?.[0]?.id ?? '',
    )
    expect(input.labels?.[0]?.textContent).toBe('Guests')
    expect(decrease.getAttribute('aria-label')).toBe('Decrease')
    expect(increase.getAttribute('aria-label')).toBe('Increase')
    expect([decrease.type, increase.type]).toEqual(['button', 'button'])
  })

  it('changes the value by one step, within the limits, and announces it', async () => {
    const page = await setup(type)
    expect(page.status()).toBe('')

    await page.press(page.decrease)
    expect(page.app.value()).toBe(2)
    expect(page.status()).toBe('2')

    await page.press(page.decrease)
    await page.press(page.decrease)
    expect(page.app.value()).toBe(0)

    await page.press(page.increase)
    expect(page.app.value()).toBe(2)
    expect(page.status()).toBe('2')

    // Screen readers already announce what people type.
    page.input.value = '3'
    page.input.dispatchEvent(new Event('input', { bubbles: true }))
    await page.fixture.whenStable()
    expect(page.app.value()).toBe(3)
    expect(page.status()).toBe('')
  })

  it('shows an error after people leave a button', async () => {
    const page = await setup(type)
    const error = page.host.querySelector('hn-field-error')
    page.increase.focus()
    await page.press(page.increase)
    expect(error?.textContent?.trim()).toBe('')

    page.decrease.focus()
    await page.fixture.whenStable()
    expect(error?.textContent?.trim()).toBe('')

    page.decrease.blur()
    await page.fixture.whenStable()
    expect(error?.textContent?.trim()).toBe('We are full')
  })

  it('waits with the error while people move from the input to a button', async () => {
    const page = await setup(type)
    const error = page.host.querySelector('hn-field-error')
    page.input.focus()
    await page.press(page.increase)
    page.increase.focus()
    await page.fixture.whenStable()
    expect(error?.textContent?.trim()).toBe('')

    page.increase.blur()
    await page.fixture.whenStable()
    expect(error?.textContent?.trim()).toBe('We are full')
  })

  it('does not tell the form about a step that changes nothing', async () => {
    const page = await setup(type)
    await page.press(page.increase)
    let events = 0
    page.input.addEventListener('input', () => events++)

    await page.press(page.increase)

    expect(page.app.value()).toBe(6)
    expect(events).toBe(0)
  })

  it('disables its buttons with the input', async () => {
    const page = await setup(type)
    expect(page.increase.disabled).toBe(false)

    page.app.setDisabled()
    await page.fixture.whenStable()
    await expect.poll(() => page.increase.disabled).toBe(true)
    expect(page.decrease.disabled).toBe(true)
  })
})

@Component({
  imports: PARTS,
  template: `<hn-number-input [texts]="texts()">
    <input hnInput type="number" aria-label="Guests" />
  </hn-number-input>`,
})
class TextsHost {
  readonly texts = signal<Partial<HnNumberInputTexts>>({})
}

it('takes texts from a shared provider, and from the component', async () => {
  TestBed.configureTestingModule({
    providers: [
      hnProvideNumberInputTexts({ decrease: 'Minska', increase: 'Öka' }),
    ],
  })
  const page = await setup(TextsHost)
  expect(page.decrease.getAttribute('aria-label')).toBe('Minska')

  page.app.texts.set({ increase: 'Fler gäster' })
  await page.fixture.whenStable()

  expect(page.decrease.getAttribute('aria-label')).toBe('Minska')
  expect(page.increase.getAttribute('aria-label')).toBe('Fler gäster')
})
