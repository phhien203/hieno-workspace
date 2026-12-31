import { act, fireEvent, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import {
  HnCommand,
  HnCommandGroup,
  HnCommandItem,
  HnCommandTextsProvider,
} from './index'

// jsdom has no layout.
beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => undefined
})

const onChoose = vi.fn()

function Commands({ late = [] }: { late?: string[] }) {
  return (
    <HnCommand label="Commands">
      <HnCommandGroup label="Loans">
        <HnCommandItem onChoose={() => onChoose('renew')}>
          Renew loans
        </HnCommandItem>
        <HnCommandItem disabled onChoose={() => onChoose('return')}>
          Return a book
        </HnCommandItem>
      </HnCommandGroup>
      <HnCommandGroup label="Account">
        <HnCommandItem keywords="profile" onChoose={() => onChoose('settings')}>
          Käyttäjän settings
        </HnCommandItem>
        {late.map((name) => (
          <HnCommandItem key={name}>{name}</HnCommandItem>
        ))}
      </HnCommandGroup>
    </HnCommand>
  )
}

const input = () => screen.getByRole<HTMLInputElement>('combobox')
const status = () => screen.getByRole('status').textContent
const active = () =>
  document.getElementById(input().getAttribute('aria-activedescendant') ?? '')
    ?.textContent
const visible = (role: string) =>
  [...document.querySelectorAll(`[role=${role}]:not([data-hidden])`)].map(
    (element) =>
      role === 'group'
        ? element.firstElementChild?.textContent
        : element.textContent,
  )
async function search(text: string) {
  await userEvent.clear(input())
  await userEvent.type(input(), text)
  return visible('option')
}

describe('HnCommand', () => {
  it('is a search box that controls a list with groups', () => {
    const ref = createRef<HTMLInputElement>()
    render(
      <HnCommand label="Commands" className="mine" inputRef={ref}>
        <HnCommandGroup label="Loans">
          <HnCommandItem>Renew loans</HnCommandItem>
        </HnCommandGroup>
      </HnCommand>,
    )
    expect(ref.current).toBe(input())
    expect(input().parentElement?.className).toBe('hn-command mine')
    const list = screen.getByRole('listbox', { name: 'Commands' })
    expect(input().getAttribute('aria-controls')).toBe(list.id)
    expect(screen.getByRole('group', { name: 'Loans' })).toBeTruthy()
    expect(active()).toBe('Renew loans')
  })

  it('moves with the arrow keys, past the disabled command, and wraps', async () => {
    render(<Commands />)
    await userEvent.type(input(), '{ArrowDown}')
    expect(active()).toBe('Käyttäjän settings')
    await userEvent.keyboard('{ArrowDown}')
    expect(active()).toBe('Renew loans')
    await userEvent.keyboard('{ArrowUp}')
    expect(active()).toBe('Käyttäjän settings')
  })

  it('chooses the active command with Enter, and starts again', async () => {
    onChoose.mockClear()
    render(<Commands />)
    await userEvent.type(input(), 'sett{Enter}')
    expect(onChoose.mock.calls).toEqual([['settings']])
    expect(input().value).toBe('')
    expect(visible('option')).toHaveLength(3)
  })

  it('chooses the command that people press, unless it is disabled', async () => {
    onChoose.mockClear()
    render(<Commands />)
    await userEvent.click(screen.getByText('Return a book'))
    expect(onChoose).not.toHaveBeenCalled()
    await userEvent.click(screen.getByText('Käyttäjän settings'))
    expect(onChoose.mock.calls).toEqual([['settings']])
  })

  it('finds words in any order, without case and accents, and keywords', async () => {
    render(<Commands />)
    expect(await search('LOANS ren')).toEqual(['Renew loans'])
    expect(visible('group')).toEqual(['Loans'])
    expect(status()).toBe('1 result')
    expect(await search('kaytt')).toEqual(['Käyttäjän settings'])
    expect(active()).toBe('Käyttäjän settings')
    expect(await search('profile')).toEqual(['Käyttäjän settings'])
  })

  it('says when there is nothing, and does not send a form around it', async () => {
    onChoose.mockClear()
    render(<Commands />)
    expect(await search('zzz')).toEqual([])
    expect(status()).toBe('No results')
    expect(input().hasAttribute('aria-activedescendant')).toBe(false)
    expect(fireEvent.keyDown(input(), { key: 'Enter' })).toBe(false)
    expect(onChoose).not.toHaveBeenCalled()
    await userEvent.clear(input())
    expect(status()).toBe('')
  })

  it('finds commands that appear during the search', async () => {
    const { rerender } = render(<Commands />)
    await search('al')
    expect(status()).toBe('No results')
    rerender(<Commands late={['Alpha', 'Beta', 'Alpine']} />)
    expect(status()).toBe('2 results')
    rerender(<Commands late={['Beta']} />)
    expect(status()).toBe('No results')
  })

  it('finds a command that changes without its parent', async () => {
    let rename: (name: string) => void = () => undefined
    function Late() {
      const [name, setName] = useState('Beta')
      rename = setName
      return <HnCommandItem>{name}</HnCommandItem>
    }
    render(
      <HnCommand label="Commands">
        <Late />
      </HnCommand>,
    )
    await search('al')
    expect(status()).toBe('No results')
    await act(async () => rename('Alpha'))
    expect(status()).toBe('1 result')
    expect(active()).toBe('Alpha')
  })

  it('takes texts from the provider', async () => {
    render(
      <HnCommandTextsProvider texts={{ results: () => 'Ei tuloksia' }}>
        <Commands />
      </HnCommandTextsProvider>,
    )
    await search('zzz')
    expect(status()).toBe('Ei tuloksia')
  })
})
