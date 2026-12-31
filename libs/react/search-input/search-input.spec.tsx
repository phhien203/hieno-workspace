import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { HnField, HnFieldError, HnLabel } from '../field'
import {
  HnSearchInput,
  type HnSearchInputProps,
  HnSearchInputTextsProvider,
} from './index'

const PLACES = ['Oulu', 'Oulunsalo', 'Turku']

function PlaceSearch(props: HnSearchInputProps) {
  const [place, setPlace] = useState('')
  return (
    <HnField>
      <HnLabel>Place</HnLabel>
      <HnSearchInput
        {...props}
        value={place}
        onValueChange={setPlace}
        suggestions={
          place ? PLACES.filter((name) => name.startsWith(place)) : []
        }
      />
      <HnFieldError />
    </HnField>
  )
}

const box = () => screen.getByRole<HTMLInputElement>('combobox')
const options = () =>
  screen.queryAllByRole('option').map((option) => option.textContent)
const active = () =>
  document.getElementById(box().getAttribute('aria-activedescendant') ?? '')
    ?.textContent

describe('HnSearchInput', () => {
  it('is an ordinary search box without suggestions', () => {
    const ref = createRef<HTMLInputElement>()
    render(
      <HnSearchInput
        ref={ref}
        aria-label="Site"
        autoComplete="on"
        className="mine"
        name="query"
        defaultValue="library"
      />,
    )
    const input = screen.getByRole<HTMLInputElement>('searchbox')
    expect(ref.current).toBe(input)
    expect(input.className).toBe('hn-input mine')
    expect(input.name).toBe('query')
    expect(input.value).toBe('library')
    expect(input.autocomplete).toBe('on')
    expect(input.hasAttribute('role')).toBe(false)
    expect(input.hasAttribute('aria-expanded')).toBe(false)
  })

  it('searches with its button and with Enter', async () => {
    const onSearch = vi.fn()
    render(<PlaceSearch onSearch={onSearch} />)
    await userEvent.type(box(), 'Vaasa')
    await userEvent.click(screen.getByRole('button', { name: 'Search' }))
    await userEvent.type(box(), '{Enter}')
    expect(onSearch.mock.calls).toEqual([['Vaasa'], ['Vaasa']])
  })

  it('clears the text as if people did it, and moves focus to the input', async () => {
    const onChange = vi.fn()
    const onSearch = vi.fn()
    render(
      <HnSearchInput
        aria-label="Site"
        defaultValue="Vaasa"
        onChange={(event) => onChange(event.target.value)}
        onSearch={onSearch}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }))
    const input = screen.getByRole<HTMLInputElement>('searchbox')
    expect(input.value).toBe('')
    expect(document.activeElement).toBe(input)
    expect(onChange.mock.calls).toEqual([['']])
    expect(onSearch).not.toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull()
  })

  it('searches for the suggestion that people choose, and does not submit', async () => {
    const onSearch = vi.fn()
    const onSubmit = vi.fn((event: { preventDefault: () => void }) =>
      event.preventDefault(),
    )
    render(
      <form onSubmit={onSubmit}>
        <PlaceSearch onSearch={onSearch} />
      </form>,
    )
    await userEvent.type(box(), 'Ou')
    expect(options()).toEqual(['Oulu', 'Oulunsalo'])
    expect(screen.getByText('2 suggestions')).toBeTruthy()
    expect(active()).toBeUndefined()

    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    expect(active()).toBe('Oulunsalo')
    await userEvent.keyboard('{Enter}')
    expect(box().value).toBe('Oulunsalo')
    expect(onSearch.mock.calls).toEqual([['Oulunsalo']])
    expect(onSubmit).not.toHaveBeenCalled()
    expect(options()).toEqual([])
  })

  it('searches for the typed text when no suggestion is active', async () => {
    const onSearch = vi.fn()
    render(<PlaceSearch onSearch={onSearch} />)
    await userEvent.type(box(), 'Ou{Enter}')
    expect(onSearch.mock.calls).toEqual([['Ou']])
    expect(options()).toEqual([])
  })

  it('goes past both ends of the list, back to the typed text', async () => {
    render(<PlaceSearch />)
    await userEvent.type(box(), 'Ou{ArrowUp}')
    expect(active()).toBe('Oulunsalo')
    await userEvent.keyboard('{ArrowDown}')
    expect(active()).toBeUndefined()
  })

  it('closes the suggestions with Escape and keeps the text', async () => {
    render(<PlaceSearch />)
    await userEvent.type(box(), 'Ou{Escape}')
    expect(options()).toEqual([])
    expect(box().value).toBe('Ou')
    await userEvent.keyboard('{ArrowDown}')
    expect(options()).toEqual(['Oulu', 'Oulunsalo'])
  })

  it('counts its buttons as a part of the input when people leave', async () => {
    const onBlur = vi.fn()
    render(<PlaceSearch required onBlur={onBlur} />)
    await userEvent.tab()
    await userEvent.tab()
    expect(onBlur).not.toHaveBeenCalled()
    await userEvent.tab()
    expect(onBlur).toHaveBeenCalledTimes(1)
    expect(await screen.findByText('Fill in this field')).toBeTruthy()
    expect(box().getAttribute('aria-invalid')).toBe('true')
  })

  it('is disabled by its field, together with its buttons', () => {
    render(
      <HnField disabled>
        <HnSearchInput aria-label="Site" defaultValue="Vaasa" />
      </HnField>,
    )
    expect(screen.getByRole<HTMLInputElement>('searchbox').disabled).toBe(true)
    const [button, ...others] = screen.getAllByRole<HTMLButtonElement>('button')
    expect(button?.disabled).toBe(true)
    expect(others).toEqual([])
  })

  it('goes back to its first text when the form is reset', async () => {
    render(
      <form>
        <HnSearchInput aria-label="Site" defaultValue="Vaasa" />
        <button type="reset">Reset</button>
      </form>,
    )
    const input = screen.getByRole<HTMLInputElement>('searchbox')
    await userEvent.type(input, 'n')
    expect(input.value).toBe('Vaasan')
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(input.value).toBe('Vaasa')
  })

  it('takes texts from the provider and from the prop', () => {
    render(
      <HnSearchInputTextsProvider texts={{ search: 'Sök', clear: 'Rensa' }}>
        <HnSearchInput
          aria-label="Site"
          defaultValue="a"
          texts={{ clear: 'Töm' }}
        />
      </HnSearchInputTextsProvider>,
    )
    expect(screen.getByRole('button', { name: 'Sök' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Töm' })).toBeTruthy()
  })
})
