import { Component, type Type, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import {
  FormField,
  disabled,
  form,
  readonly,
  required,
} from '@angular/forms/signals'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { HnField, HnFieldError, HnHelperText, HnLabel } from '../field'
import {
  HnMultiSelect,
  HnSelect,
  type HnSelectGroup,
  type HnSelectOption,
  hnProvideSelectTexts,
} from './index'

const PARTS = [
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnMultiSelect,
  HnSelect,
]

const LANGUAGES: HnSelectOption<string>[] = [
  { value: 'fi', label: 'Finnish' },
  { value: 'sv', label: 'Swedish' },
  { value: 'se', label: 'Northern Sámi', disabled: true },
  { value: 'en', label: 'English' },
]

// jsdom has no layout.
beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => undefined
  globalThis.ResizeObserver ??= class {
    observe() {
      return
    }
    unobserve() {
      return
    }
    disconnect() {
      return
    }
  }
})

afterEach(() => document.body.replaceChildren())

async function setup<T>(type: Type<T>) {
  const fixture = TestBed.createComponent(type)
  document.body.append(fixture.nativeElement)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  const active = () => document.activeElement as HTMLElement
  const options = () =>
    [...document.querySelectorAll<HTMLElement>('[role=option]')].filter(
      (option) => !option.hasAttribute('data-hidden'),
    )
  return {
    fixture,
    app: fixture.componentInstance,
    host,
    trigger: host.querySelector('.hn-select-trigger') as HTMLButtonElement,
    error: () => host.querySelector('hn-field-error')?.textContent?.trim(),
    options,
    labels: () => options().map((option) => option.textContent?.trim()),
    option: (label: string) =>
      options().find(
        (option) => option.textContent?.trim() === label,
      ) as HTMLElement,
    button: (name: string) =>
      document.querySelector(
        `button[aria-label="${name}"]`,
      ) as HTMLButtonElement,
    async press(key: string) {
      const keyCode = { ArrowDown: 40, ArrowUp: 38, Escape: 27, Tab: 9 }[key]
      active().dispatchEvent(
        new KeyboardEvent('keydown', {
          key,
          keyCode,
          bubbles: true,
          cancelable: true,
        }),
      )
      await fixture.whenStable()
    },
    async click(element: HTMLElement) {
      element.click()
      await fixture.whenStable()
    },
    async type(text: string) {
      const input = active() as HTMLInputElement
      input.value = text
      input.dispatchEvent(new Event('input', { bubbles: true }))
      await fixture.whenStable()
    },
    async leave() {
      active().blur()
      await fixture.whenStable()
    },
  }
}

interface FormHost {
  value(): string | null
  setDisabled(): void
  readonly filterable: ReturnType<typeof signal<boolean>>
}

@Component({
  imports: [...PARTS, FormField],
  template: `
    <hn-field>
      <label hnLabel>Language</label>
      <hn-select
        placeholder="Choose a language"
        [filterable]="filterable()"
        [options]="options"
        [formField]="person.language"
      />
      <hn-field-error />
      <hn-helper-text>We write in this language</hn-helper-text>
    </hn-field>
  `,
})
class SignalHost implements FormHost {
  private readonly model = signal<{ language: string | null }>({
    language: null,
  })
  private readonly off = signal(false)
  readonly filterable = signal(false)
  readonly options = LANGUAGES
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
      <hn-select
        placeholder="Choose a language"
        [filterable]="filterable()"
        [options]="options"
        [formControl]="language"
      />
      <hn-field-error />
      <hn-helper-text>We write in this language</hn-helper-text>
    </hn-field>
  `,
})
class ReactiveHost implements FormHost {
  readonly filterable = signal(false)
  readonly options = LANGUAGES
  readonly language = new FormControl<string | null>(null, Validators.required)
  value = () => this.language.value
  setDisabled = () => this.language.disable()
}

const HOSTS: [string, Type<FormHost>][] = [
  ['Signal Forms', SignalHost],
  ['Reactive Forms', ReactiveHost],
]

describe.each(HOSTS)('HnSelect with %s', (_, type) => {
  it('is a labelled and described combobox with the states of the form', async () => {
    const page = await setup(type)
    const label = page.host.querySelector('label') as HTMLLabelElement
    const helperText = page.host.querySelector('hn-helper-text') as HTMLElement

    expect(page.trigger.getAttribute('role')).toBe('combobox')
    expect(label.control).toBe(page.trigger)
    expect(page.trigger.getAttribute('aria-describedby')).toBe(helperText.id)
    expect(page.trigger.getAttribute('aria-required')).toBe('true')
    expect(page.trigger.textContent?.trim()).toBe('Choose a language')

    page.app.setDisabled()
    await page.fixture.whenStable()
    expect(page.trigger.disabled).toBe(true)
  })

  it('gives the chosen value to the form, and keeps focus', async () => {
    const page = await setup(type)
    page.trigger.focus()
    await page.click(page.trigger)
    expect(page.labels()).toEqual([
      'Finnish',
      'Swedish',
      'Northern Sámi',
      'English',
    ])
    const list = document.querySelector('[role=listbox]') as HTMLElement
    expect(list.getAttribute('aria-labelledby')).toBe(
      page.host.querySelector('label')?.id,
    )

    await page.click(page.option('Swedish'))
    expect(page.app.value()).toBe('sv')
    expect(page.trigger.textContent?.trim()).toBe('Swedish')
    expect(page.options()).toEqual([])
    expect(document.activeElement).toBe(page.trigger)
    expect(page.error()).toBe('')
  })

  it('works with the keyboard, and skips disabled options', async () => {
    const page = await setup(type)
    page.trigger.focus()
    await page.press('ArrowDown')
    for (let press = 0; press < 2; press++) await page.press('ArrowDown')
    expect(page.trigger.getAttribute('aria-activedescendant')).toBe(
      page.option('English').id,
    )
    await page.press('Enter')
    expect(page.app.value()).toBe('en')
  })

  it('shows an error after people leave, not when the list closes', async () => {
    const page = await setup(type)
    page.trigger.focus()
    await page.click(page.trigger)
    await page.press('Escape')
    expect(page.options()).toEqual([])
    expect(page.error()).toBe('')

    await page.leave()
    expect(page.error()).toBe('Fill in this field')
    expect(page.trigger.getAttribute('aria-invalid')).toBe('true')
  })

  it('filters the options by a part of the label', async () => {
    const page = await setup(type)
    page.app.filterable.set(true)
    await page.fixture.whenStable()
    const trigger = page.host.querySelector(
      '.hn-select-trigger',
    ) as HTMLButtonElement
    expect(page.host.querySelector('label')?.control).toBe(trigger)

    trigger.focus()
    await page.click(trigger)
    const input = document.activeElement as HTMLInputElement
    expect(input.getAttribute('aria-label')).toBe('Filter the options')
    await page.type('SWE')
    expect(page.labels()).toEqual(['Swedish'])
    const status = document.querySelector('[role=status]')
    expect(status?.textContent?.trim()).toBe('1 result')

    await page.type('xyz')
    expect(status?.textContent?.trim()).toBe('No results')
    await page.type('ami')
    expect(page.labels()).toEqual(['Northern Sámi'])

    await page.type('eng')
    await page.press('Enter')
    expect(page.app.value()).toBe('en')
    expect(document.activeElement).toBe(trigger)
    expect(page.error()).toBe('')
  })
})

@Component({
  imports: PARTS,
  template: `
    <hn-select
      aria-label="Area"
      [filterable]="filterable()"
      [options]="areas"
      [(value)]="area"
    />
  `,
})
class PlainHost {
  readonly filterable = signal(false)
  readonly area = signal<number | null>(7)
  readonly areas: HnSelectGroup<number | null>[] = [
    { label: 'North', options: [{ value: 7, label: 'Oulu' }] },
    {
      label: 'South',
      options: [
        { value: 0, label: 'Turku' },
        { value: null, label: 'No preference' },
      ],
    },
  ]
}

it.each([false, true])(
  'has groups, and takes any value (filterable: %s)',
  async (filterable) => {
    const page = await setup(PlainHost)
    page.app.filterable.set(filterable)
    await page.fixture.whenStable()
    const trigger = page.host.querySelector(
      '.hn-select-trigger',
    ) as HTMLButtonElement
    expect(trigger.getAttribute('aria-label')).toBe('Area')
    expect(trigger.textContent?.trim()).toBe('Oulu')

    trigger.focus()
    await page.click(trigger)
    const groups = [...document.querySelectorAll('[role=group]')].map((group) =>
      document
        .getElementById(group.getAttribute('aria-labelledby') ?? '')
        ?.textContent?.trim(),
    )
    expect(groups).toEqual(['North', 'South'])
    expect(page.option('Oulu').getAttribute('aria-selected')).toBe('true')

    await page.click(page.option('Turku'))
    expect(page.app.area()).toBe(0)
    await page.click(trigger)
    await page.click(page.option('No preference'))
    expect(page.app.area()).toBeNull()
    expect(trigger.textContent?.trim()).toBe('No preference')
  },
)

@Component({
  imports: [...PARTS, FormField],
  template: `
    <hn-field>
      <label hnLabel>Languages</label>
      <hn-multi-select
        [filterable]="filterable()"
        [options]="options"
        [formField]="person.languages"
      />
      <hn-field-error />
    </hn-field>
  `,
})
class SeveralSignalHost {
  private readonly model = signal<{ languages: string[] }>({ languages: [] })
  readonly filterable = signal(false)
  readonly options = LANGUAGES
  readonly person = form(this.model)
  value = () => this.model().languages
}

@Component({
  imports: [...PARTS, ReactiveFormsModule],
  template: `
    <hn-field>
      <label hnLabel>Languages</label>
      <hn-multi-select
        [filterable]="filterable()"
        [options]="options"
        [formControl]="languages"
      />
      <hn-field-error />
    </hn-field>
  `,
})
class SeveralReactiveHost {
  readonly filterable = signal(false)
  readonly options = LANGUAGES
  readonly languages = new FormControl<string[]>([], { nonNullable: true })
  value = () => this.languages.value
}

describe.each([
  ['Signal Forms', SeveralSignalHost],
  ['Reactive Forms', SeveralReactiveHost],
] as [string, Type<SeveralSignalHost | SeveralReactiveHost>][])(
  'HnMultiSelect with %s',
  (_, type) => {
    it.each([false, true])(
      'stays open while people choose (filterable: %s)',
      async (filterable) => {
        const page = await setup(type)
        page.app.filterable.set(filterable)
        await page.fixture.whenStable()
        const trigger = page.host.querySelector(
          '.hn-select-trigger',
        ) as HTMLButtonElement
        trigger.focus()
        await page.click(trigger)
        await page.click(page.option('English'))
        await page.click(page.option('Finnish'))

        // In the order of the options.
        expect(page.app.value()).toEqual(['fi', 'en'])
        expect(trigger.textContent?.trim()).toBe('Finnish, English')
        expect(page.option('English').getAttribute('aria-selected')).toBe(
          'true',
        )
        const list = document.querySelector('[role=listbox]')
        expect(list?.getAttribute('aria-multiselectable')).toBe('true')

        await page.click(page.option('English'))
        expect(page.app.value()).toEqual(['fi'])
      },
    )

    it('removes a choice with its tag, and moves focus to the next one', async () => {
      const page = await setup(type)
      await page.click(page.trigger)
      for (const label of ['Finnish', 'Swedish', 'English']) {
        await page.click(page.option(label))
      }
      page.trigger.focus()
      await page.press('Escape')

      page.button('Remove Swedish').focus()
      await page.click(page.button('Remove Swedish'))
      expect(page.app.value()).toEqual(['fi', 'en'])
      expect(document.activeElement).toBe(page.button('Remove English'))
      expect(
        page.host.querySelector('.hn-select-status')?.textContent?.trim(),
      ).toBe('Swedish removed')

      const clear = [...page.host.querySelectorAll('button')].find(
        (button) => button.textContent?.trim() === 'Remove all',
      ) as HTMLButtonElement
      clear.focus()
      await page.click(clear)
      expect(page.app.value()).toEqual([])
      expect(document.activeElement).toBe(page.trigger)
    })
  },
)

it('takes texts from a shared provider', async () => {
  TestBed.configureTestingModule({
    providers: [hnProvideSelectTexts({ filter: 'Filtrera' })],
  })
  const page = await setup(PlainHost)
  page.app.filterable.set(true)
  await page.fixture.whenStable()
  await page.click(
    page.host.querySelector('.hn-select-trigger') as HTMLButtonElement,
  )
  expect(document.activeElement?.getAttribute('aria-label')).toBe('Filtrera')
})

@Component({
  imports: [...PARTS, FormField, ReactiveFormsModule],
  template: `
    <hn-field>
      <label hnLabel>Language</label>
      <hn-select [options]="options()" [formField]="person.language" />
    </hn-field>
    <hn-field>
      <label hnLabel>Languages</label>
      <hn-multi-select [options]="options()" [formField]="person.languages" />
    </hn-field>
    <hn-multi-select
      aria-label="Nullable"
      [options]="options()"
      [formControl]="nullable"
    />
  `,
})
class EdgeHost {
  readonly model = signal({ language: 'sv', languages: ['fi', 'sv'] })
  readonly locked = signal(false)
  readonly options = signal(LANGUAGES)
  readonly person = form(this.model, (path) => {
    readonly(path.language, { when: () => this.locked() })
    readonly(path.languages, { when: () => this.locked() })
  })
  readonly nullable = new FormControl<string[] | null>(['fi'])
}

describe('edge cases', () => {
  it('follows the readonly rule of Signal Forms', async () => {
    const page = await setup(EdgeHost)
    page.app.locked.set(true)
    await page.fixture.whenStable()

    const [one, several] =
      page.host.querySelectorAll<HTMLButtonElement>('.hn-select-trigger')
    for (const trigger of [one, several]) {
      expect(trigger.getAttribute('aria-readonly')).toBe('true')
      expect(trigger.disabled).toBe(false)
      trigger.focus()
      expect(document.activeElement).toBe(trigger)
      await page.click(trigger)
      await page.press('ArrowDown')
      expect(page.options()).toEqual([])
    }
    expect(one.textContent?.trim()).toBe('Swedish')
    expect(page.host.querySelector('label')?.htmlFor).toBe(one.id)
    // Only the select that is not read-only has a tag with a button.
    expect(page.host.querySelectorAll('button.hn-select-tag')).toHaveLength(1)
  })

  it('takes null for no choices', async () => {
    const page = await setup(EdgeHost)
    page.app.nullable.reset()
    await page.fixture.whenStable()
    expect(page.button('Remove Finnish')).toBeTruthy()

    const trigger = page.host.querySelector<HTMLButtonElement>(
      '[aria-label=Nullable]',
    ) as HTMLButtonElement
    await page.click(trigger)
    await page.click(page.option('English'))
    expect(page.app.nullable.value).toEqual(['en'])
  })

  it('keeps a value that has no option at the moment', async () => {
    const page = await setup(EdgeHost)
    page.app.options.set(LANGUAGES.slice(1))
    await page.fixture.whenStable()
    const [, several] =
      page.host.querySelectorAll<HTMLButtonElement>('.hn-select-trigger')
    await page.click(several)
    await page.click(page.option('English'))
    expect(page.app.model().languages).toEqual(['fi', 'sv', 'en'])
  })
})
