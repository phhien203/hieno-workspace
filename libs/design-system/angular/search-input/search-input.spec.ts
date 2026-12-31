import { Component, type Type, computed, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, ReactiveFormsModule } from '@angular/forms'
import { FormField, disabled, form } from '@angular/forms/signals'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { HnField, HnLabel } from '../field'
import { HnInput } from '../input'
import { HnSearchInput, hnProvideSearchInputTexts } from './index'

const PARTS = [HnField, HnInput, HnLabel, HnSearchInput]
const PLACES = ['Oulu', 'Oulunsalo', 'Turku']
const matches = (query: string) =>
  query ? PLACES.filter((place) => place.startsWith(query)) : []

beforeAll(() => {
  // jsdom has no layout.
  Element.prototype.scrollIntoView ??= () => undefined
})
afterEach(() => document.body.replaceChildren())

interface FormHost {
  value(): string
  readonly searches: string[]
  setDisabled(): void
}

@Component({
  imports: [...PARTS, FormField],
  template: `
    <hn-field>
      <label hnLabel>Place</label>
      <hn-search-input
        [suggestions]="suggestions()"
        (searched)="searches.push($event)"
      >
        <input hnInput type="search" [formField]="search.place" />
      </hn-search-input>
    </hn-field>
  `,
})
class SignalHost implements FormHost {
  private readonly model = signal({ place: '' })
  private readonly off = signal(false)
  readonly searches: string[] = []
  readonly search = form(this.model, (path) => {
    disabled(path.place, { when: () => this.off() })
  })
  readonly suggestions = computed(() => matches(this.model().place))
  value = () => this.model().place
  setDisabled = () => this.off.set(true)
}

@Component({
  imports: [...PARTS, ReactiveFormsModule],
  template: `
    <hn-field>
      <label hnLabel>Place</label>
      <hn-search-input
        [suggestions]="suggestions()"
        (searched)="searches.push($event)"
      >
        <input hnInput type="search" [formControl]="place" />
      </hn-search-input>
    </hn-field>
  `,
})
class ReactiveHost implements FormHost {
  readonly searches: string[] = []
  readonly place = new FormControl('', { nonNullable: true })
  suggestions = () => matches(this.place.value)
  value = () => this.place.value
  setDisabled = () => this.place.disable()
}

async function setup<T>(type: Type<T>) {
  const fixture = TestBed.createComponent(type)
  document.body.append(fixture.nativeElement)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  const input = host.querySelector('input') as HTMLInputElement
  const options = () => [
    ...document.querySelectorAll<HTMLElement>('[role=option]'),
  ]
  return {
    fixture,
    app: fixture.componentInstance,
    input,
    options,
    labels: () => options().map((option) => option.textContent?.trim()),
    button: (name: string) =>
      host.querySelector(`button[aria-label="${name}"]`) as HTMLButtonElement,
    status: () =>
      host.querySelector('.hn-search-input-status')?.textContent?.trim(),
    async type(text: string) {
      input.focus()
      input.value = text
      input.dispatchEvent(new Event('input', { bubbles: true }))
      await fixture.whenStable()
      await fixture.whenStable()
    },
    async press(key: string) {
      const event = new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        cancelable: true,
      })
      input.dispatchEvent(event)
      await fixture.whenStable()
      return event
    },
    async click(element: HTMLElement) {
      element.click()
      await fixture.whenStable()
    },
  }
}

const HOSTS: [string, Type<FormHost>][] = [
  ['Signal Forms', SignalHost],
  ['Reactive Forms', ReactiveHost],
]

describe.each(HOSTS)('HnSearchInput with %s', (_, type) => {
  it('searches with its button and with Enter', async () => {
    const page = await setup(type)
    await page.type('Vaasa')
    await page.click(page.button('Search'))
    await page.press('Enter')
    expect(page.app.searches).toEqual(['Vaasa', 'Vaasa'])
  })

  it('clears the text, and moves focus to the input', async () => {
    const page = await setup(type)
    expect(page.button('Clear')).toBeNull()
    await page.type('Vaasa')
    page.button('Clear').focus()
    await page.click(page.button('Clear'))

    expect(page.app.value()).toBe('')
    expect(page.input.value).toBe('')
    expect(document.activeElement).toBe(page.input)
    expect(page.app.searches).toEqual([])
    expect(page.button('Clear')).toBeNull()
  })

  it('suggests, and searches for the suggestion that people choose', async () => {
    const page = await setup(type)
    expect(page.input.getAttribute('role')).toBe('combobox')
    expect(page.input.getAttribute('aria-expanded')).toBe('false')

    await page.type('Ou')
    expect(page.input.getAttribute('aria-expanded')).toBe('true')
    expect(page.labels()).toEqual(['Oulu', 'Oulunsalo'])
    expect(page.status()).toBe('2 suggestions')
    expect(page.input.getAttribute('aria-activedescendant')).toBeNull()

    await page.press('ArrowDown')
    await page.press('ArrowDown')
    const [, second] = page.options()
    expect(page.input.getAttribute('aria-activedescendant')).toBe(second.id)
    expect(second.getAttribute('aria-selected')).toBe('true')
    const enter = await page.press('Enter')

    // Enter chooses here, so it does not submit the form.
    expect(enter.defaultPrevented).toBe(true)
    expect(page.app.value()).toBe('Oulunsalo')
    expect(page.app.searches).toEqual(['Oulunsalo'])
    expect(page.options()).toEqual([])
  })

  it('searches for the typed text when no suggestion is active', async () => {
    const page = await setup(type)
    await page.type('Ou')
    const enter = await page.press('Enter')
    expect(enter.defaultPrevented).toBe(false)
    expect(page.app.searches).toEqual(['Ou'])
    expect(page.options()).toEqual([])
  })

  it('goes past both ends of the list, back to the typed text', async () => {
    const page = await setup(type)
    await page.type('Ou')
    await page.press('ArrowUp')
    expect(page.input.getAttribute('aria-activedescendant')).toBe(
      page.options()[1].id,
    )
    await page.press('ArrowDown')
    expect(page.input.getAttribute('aria-activedescendant')).toBeNull()
  })

  it('closes the suggestions with Escape and keeps the text', async () => {
    const page = await setup(type)
    await page.type('Ou')
    const escape = await page.press('Escape')
    expect(escape.defaultPrevented).toBe(true)
    expect(page.options()).toEqual([])
    expect(page.input.value).toBe('Ou')

    await page.press('ArrowDown')
    expect(page.labels()).toEqual(['Oulu', 'Oulunsalo'])
  })

  it('closes the suggestions when people leave', async () => {
    const page = await setup(type)
    await page.type('Ou')
    page.input.blur()
    await page.fixture.whenStable()
    expect(page.options()).toEqual([])
  })

  it('disables its buttons with the input', async () => {
    const page = await setup(type)
    page.app.setDisabled()
    await page.fixture.whenStable()
    await expect.poll(() => page.button('Search').disabled).toBe(true)
  })
})

@Component({
  imports: PARTS,
  template: `<hn-search-input>
    <input hnInput type="search" aria-label="Search" />
  </hn-search-input>`,
})
class PlainHost {}

it('is an ordinary search box without suggestions, with replaceable texts', async () => {
  TestBed.configureTestingModule({
    providers: [hnProvideSearchInputTexts({ search: 'Sök' })],
  })
  const page = await setup(PlainHost)
  expect(page.input.hasAttribute('role')).toBe(false)
  expect(page.button('Sök')).toBeTruthy()
})
