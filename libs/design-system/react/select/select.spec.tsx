import { act, render, screen, waitFor, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { HnField, HnFieldError, HnHelperText, HnLabel } from '../field'
import {
  HnMultiSelect,
  type HnMultiSelectProps,
  HnSelect,
  type HnSelectGroup,
  type HnSelectOption,
  type HnSelectProps,
  HnSelectTextsProvider,
} from './index'

const LANGUAGES: HnSelectOption<string>[] = [
  { value: 'fi', label: 'Finnish' },
  { value: 'sv', label: 'Swedish' },
  { value: 'se', label: 'Northern Sámi', disabled: true },
  { value: 'en', label: 'English' },
]

const AREAS: HnSelectGroup<number | null>[] = [
  { label: 'North', options: [{ value: 7, label: 'Oulu' }] },
  {
    label: 'South',
    options: [
      { value: 0, label: 'Turku' },
      { value: null, label: 'No preference' },
    ],
  },
]

// jsdom has no layout.
beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => undefined
})

const trigger = () =>
  document.querySelector('.hn-select-trigger') as HTMLButtonElement
const options = () =>
  screen.queryAllByRole('option').map((option) => option.textContent)
const openList = async () => {
  await userEvent.click(trigger())
  await screen.findByRole('listbox')
}
const choose = (name: string) =>
  userEvent.click(screen.getByRole('option', { name }))
const active = () =>
  document.getElementById(
    document.activeElement?.getAttribute('aria-activedescendant') ?? '',
  )?.textContent
const error = () => document.querySelector('.hn-field-error')?.textContent

function LanguageField(props: Partial<HnSelectProps<string>>) {
  return (
    <HnField>
      <HnLabel>Language</HnLabel>
      <HnSelect placeholder="Choose" options={LANGUAGES} {...props} />
      <HnFieldError />
      <HnHelperText>We write in this language</HnHelperText>
    </HnField>
  )
}

function LanguagesField(props: Partial<HnMultiSelectProps<string>>) {
  return (
    <HnField>
      <HnLabel>Languages</HnLabel>
      <HnMultiSelect options={LANGUAGES} {...props} />
      <HnFieldError />
    </HnField>
  )
}

describe.each([false, true])('HnSelect, filterable: %s', (filterable) => {
  it('is a labelled and described combobox', () => {
    const ref = createRef<HTMLButtonElement>()
    render(
      <LanguageField
        ref={ref}
        className="mine"
        data-testid="own"
        filterable={filterable}
        required
      />,
    )
    const select = screen.getByRole('combobox', { name: 'Language' })
    expect(select).toBe(trigger())
    expect(ref.current).toBe(select)
    expect(select.classList.contains('mine')).toBe(true)
    expect(select.dataset['testid']).toBe('own')
    expect(select.getAttribute('aria-required')).toBe('true')
    expect(select.getAttribute('aria-expanded')).toBe('false')
    expect(
      document.getElementById(select.getAttribute('aria-describedby') ?? '')
        ?.textContent,
    ).toBe('We write in this language')
    expect(select.textContent).toBe('Choose')
    expect(select.firstElementChild?.hasAttribute('data-placeholder')).toBe(
      true,
    )
  })

  it('gives the chosen value to the app and the form, and keeps focus', async () => {
    const onValueChange = vi.fn()
    render(
      <form data-testid="form">
        <LanguageField
          name="language"
          filterable={filterable}
          onValueChange={onValueChange}
        />
      </form>,
    )
    const form = screen.getByTestId<HTMLFormElement>('form')
    await openList()
    expect(options()).toEqual([
      'Finnish',
      'Swedish',
      'Northern Sámi',
      'English',
    ])
    expect(screen.getByRole('listbox', { name: 'Language' })).toBeTruthy()

    await choose('Swedish')
    expect(onValueChange.mock.calls).toEqual([['sv']])
    expect([...new FormData(form)]).toEqual([['language', 'sv']])
    expect(trigger().textContent).toBe('Swedish')
    expect(options()).toEqual([])
    expect(document.activeElement).toBe(trigger())

    act(() => form.reset())
    expect(trigger().textContent).toBe('Choose')
    expect([...new FormData(form)]).toEqual([['language', '']])
  })

  it('shows its error after people leave, not when the list closes', async () => {
    const onBlur = vi.fn()
    render(<LanguageField filterable={filterable} required onBlur={onBlur} />)
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    expect(screen.getByRole('listbox')).toBeTruthy()
    await userEvent.keyboard('{Escape}')
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)))
    expect(options()).toEqual([])
    expect(document.activeElement).toBe(trigger())
    expect(error()).toBe('')
    expect(onBlur).not.toHaveBeenCalled()

    await userEvent.tab()
    expect(await screen.findByText('Fill in this field')).toBeTruthy()
    expect(onBlur).toHaveBeenCalledTimes(1)
    expect(trigger().getAttribute('aria-invalid')).toBe('true')

    // The error goes away with the choice, not only when people leave again.
    await openList()
    await choose('English')
    expect(error()).toBe('')
  })

  it('stops a form without a choice, and moves focus to the button', async () => {
    const onSubmit = vi.fn()
    render(
      <form onSubmit={onSubmit}>
        <LanguageField filterable={filterable} name="language" required />
        <button>Send</button>
      </form>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(trigger())
    expect(await screen.findByText('Fill in this field')).toBeTruthy()
  })

  it('has groups, and takes any value', async () => {
    const onValueChange = vi.fn()
    function Area() {
      const [area, setArea] = useState<number | null>(7)
      return (
        <HnSelect
          aria-label="Area"
          filterable={filterable}
          options={AREAS}
          value={area}
          onValueChange={(next) => {
            setArea(next)
            onValueChange(next)
          }}
        />
      )
    }
    render(<Area />)
    expect(trigger().getAttribute('aria-label')).toBe('Area')
    expect(trigger().textContent).toBe('Oulu')

    await openList()
    const south = screen.getByRole('group', { name: 'South' })
    expect(within(south).getAllByRole('option')).toHaveLength(2)
    expect(
      screen
        .getByRole('option', { name: 'Oulu' })
        .getAttribute('aria-selected'),
    ).toBe('true')
    await choose('Turku')
    await openList()
    await choose('No preference')
    expect(onValueChange.mock.calls).toEqual([[0], [null]])
    expect(trigger().textContent).toBe('No preference')
  })

  it('stays closed when it is read-only, and the form still gets the value', async () => {
    render(
      <form data-testid="form">
        <LanguageField
          name="language"
          filterable={filterable}
          defaultValue="sv"
          readOnly
        />
      </form>,
    )
    expect(trigger().getAttribute('aria-readonly')).toBe('true')
    await userEvent.click(trigger())
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(trigger())
    expect(options()).toEqual([])
    const form = screen.getByTestId<HTMLFormElement>('form')
    expect(new FormData(form).get('language')).toBe('sv')
  })
})

describe('HnSelect', () => {
  it('works with the keyboard, and skips disabled options', async () => {
    const onValueChange = vi.fn()
    render(<LanguageField onValueChange={onValueChange} />)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}')
    expect(active()).toBe('Finnish')
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    expect(active()).toBe('English')
    await userEvent.keyboard('{Home}sw')
    expect(active()).toBe('Swedish')
    await userEvent.keyboard('{End}{Enter}')
    expect(onValueChange.mock.calls).toEqual([['en']])
  })

  it('does not choose a disabled option', async () => {
    render(<LanguageField />)
    await openList()
    await choose('Northern Sámi')
    expect(trigger().textContent).toBe('Choose')
    expect(options()).toHaveLength(4)
  })

  it('filters the options by a part of the label, without accents', async () => {
    render(<LanguageField filterable />)
    await openList()
    const filter = screen.getByRole('combobox', { name: 'Filter the options' })
    await waitFor(() => expect(document.activeElement).toBe(filter))
    await userEvent.keyboard('SWE')
    expect(options()).toEqual(['Swedish'])
    expect(screen.getByRole('status').textContent).toBe('1 result')
    await userEvent.clear(filter)
    await userEvent.keyboard('sami')
    expect(options()).toEqual(['Northern Sámi'])
    await userEvent.clear(filter)
    await userEvent.keyboard('xyz')
    expect(screen.getByRole('status').textContent).toBe('No results')
    expect(screen.getByRole('status').hasAttribute('data-empty')).toBe(true)
    await userEvent.clear(filter)
    await userEvent.keyboard('eng{Enter}')
    expect(trigger().textContent).toBe('English')
    expect(document.activeElement).toBe(trigger())
  })

  it('takes texts from the provider', async () => {
    render(
      <HnSelectTextsProvider texts={{ filter: 'Filtrera' }}>
        <LanguageField filterable />
      </HnSelectTextsProvider>,
    )
    await openList()
    expect(screen.getByRole('combobox', { name: 'Filtrera' })).toBeTruthy()
  })
})

describe('HnMultiSelect', () => {
  it.each([false, true])(
    'stays open while people choose (filterable: %s)',
    async (filterable) => {
      const onValueChange = vi.fn()
      render(
        <form data-testid="form">
          <LanguagesField
            name="languages"
            filterable={filterable}
            onValueChange={onValueChange}
          />
        </form>,
      )
      await openList()
      expect(
        screen.getByRole('listbox').getAttribute('aria-multiselectable'),
      ).toBe('true')
      await choose('English')
      await choose('Finnish')

      // In the order of the options.
      expect(onValueChange).toHaveBeenLastCalledWith(['fi', 'en'])
      expect(trigger().textContent).toBe('Finnish, English')
      const form = screen.getByTestId<HTMLFormElement>('form')
      expect(new FormData(form).getAll('languages')).toEqual(['fi', 'en'])

      await choose('English')
      expect(onValueChange).toHaveBeenLastCalledWith(['fi'])
    },
  )

  it('removes a choice with its tag, and moves focus to the next one', async () => {
    render(<LanguagesField defaultValue={['fi', 'sv', 'en']} />)
    await userEvent.click(
      screen.getByRole('button', { name: 'Remove Swedish' }),
    )
    expect(trigger().textContent).toBe('Finnish, English')
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Remove English' }),
    )
    expect(document.querySelector('.hn-select-status')?.textContent).toBe(
      'Swedish removed',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Remove all' }))
    expect(trigger().textContent).toBe('')
    expect(document.activeElement).toBe(trigger())
  })

  it('needs at least one choice when it is required', async () => {
    render(<LanguagesField required />)
    await userEvent.tab()
    await userEvent.tab()
    expect(await screen.findByText('Fill in this field')).toBeTruthy()
    await openList()
    await choose('Finnish')
    expect(error()).toBe('')
  })

  it.each([false, true])(
    'keeps a value that has no option at the moment (filterable: %s)',
    async (filterable) => {
      const onValueChange = vi.fn()
      render(
        <LanguagesField
          options={LANGUAGES.slice(1)}
          defaultValue={['fi', 'sv']}
          filterable={filterable}
          onValueChange={onValueChange}
        />,
      )
      expect(trigger().textContent).toBe('Swedish')
      await openList()
      await choose('English')
      expect(onValueChange.mock.calls).toEqual([[['fi', 'sv', 'en']]])
    },
  )

  it('disables its tags with the field', () => {
    render(
      <HnField disabled>
        <HnMultiSelect options={LANGUAGES} defaultValue={['fi', 'sv']} />
      </HnField>,
    )
    expect(trigger().disabled).toBe(true)
    for (const button of screen.getAllByRole<HTMLButtonElement>('button')) {
      expect(button.disabled).toBe(true)
    }
  })
})
