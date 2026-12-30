import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import {
  HnCommand,
  HnCommandGroup,
  HnCommandItem,
  hnProvideCommandTexts,
} from './index'

@Component({
  imports: [HnCommand, HnCommandGroup, HnCommandItem],
  template: `
    <hn-command label="Commands">
      <hn-command-group label="Loans">
        <hn-command-item (chosen)="chosen.set('renew')"
          >Renew loans</hn-command-item
        >
        <hn-command-item disabled (chosen)="chosen.set('return')"
          >Return a book</hn-command-item
        >
      </hn-command-group>
      <hn-command-group label="Account">
        <hn-command-item keywords="profile" (chosen)="chosen.set('settings')"
          >Käyttäjän settings</hn-command-item
        >
        @for (name of late(); track name) {
          <hn-command-item>{{ name }}</hn-command-item>
        }
      </hn-command-group>
    </hn-command>
  `,
})
class Host {
  readonly chosen = signal('')
  readonly late = signal<readonly string[]>([])
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  const input = host.querySelector('input') as HTMLInputElement
  const options = [...host.querySelectorAll<HTMLElement>('[role=option]')]
  // The test environment has no layout.
  Element.prototype.scrollIntoView = () => undefined
  const isVisible = (element: Element) => !element.hasAttribute('data-hidden')
  return {
    app: fixture.componentInstance,
    input,
    options,
    active: () =>
      document
        .getElementById(input.getAttribute('aria-activedescendant') ?? '')
        ?.textContent?.trim(),
    groups: () =>
      [...host.querySelectorAll('[role=group]')]
        .filter(isVisible)
        .map((group) => group.querySelector('div')?.textContent?.trim()),
    press: async (key: string) => {
      const event = new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        cancelable: true,
      })
      input.dispatchEvent(event)
      await fixture.whenStable()
      return event
    },
    status: () => host.querySelector('[role=status]')?.textContent?.trim(),
    type: async (text: string) => {
      input.value = text
      input.dispatchEvent(new Event('input', { bubbles: true }))
      await fixture.whenStable()
      return options.filter(isVisible).map((item) => item.textContent?.trim())
    },
    wait: () => fixture.whenStable(),
  }
}

describe('HnCommand', () => {
  it('finds commands that appear or change during the search', async () => {
    const { app, status, type, wait } = await setup()
    await type('al')
    expect(status()).toBe('No results')
    app.late.set(['Alpha', 'Beta', 'Alpine'])
    await wait()
    expect(status()).toBe('2 results')
    app.late.set(['Beta'])
    await wait()
    expect(status()).toBe('No results')
  })

  it('does not send a form around it when nothing matches', async () => {
    const { press, type } = await setup()
    await type('xyz')
    expect((await press('Enter')).defaultPrevented).toBe(true)
  })

  it('is a search box that controls a list with groups', async () => {
    const { active, input, options } = await setup()
    expect(input.getAttribute('role')).toBe('combobox')
    expect(input.getAttribute('aria-label')).toBe('Commands')
    const list = document.getElementById(
      input.getAttribute('aria-controls') ?? '',
    )
    expect(list?.getAttribute('role')).toBe('listbox')
    expect(list?.getAttribute('aria-label')).toBe('Commands')
    expect(active()).toBe('Renew loans')
    const group = options[0]?.closest('[role=group]')
    expect(
      document
        .getElementById(group?.getAttribute('aria-labelledby') ?? '')
        ?.textContent?.trim(),
    ).toBe('Loans')
  })

  it('moves with the arrow keys, past the disabled command, and wraps', async () => {
    const { active, press } = await setup()
    await press('ArrowDown')
    expect(active()).toBe('Käyttäjän settings')
    await press('ArrowDown')
    expect(active()).toBe('Renew loans')
    await press('ArrowUp')
    expect(active()).toBe('Käyttäjän settings')
  })

  it('chooses the active command with Enter, and starts again', async () => {
    const { app, input, press, type } = await setup()
    await type('sett')
    expect((await press('Enter')).defaultPrevented).toBe(true)
    expect(app.chosen()).toBe('settings')
    expect(input.value).toBe('')
  })

  it('chooses the command that people press, unless it is disabled', async () => {
    const { app, options, wait } = await setup()
    options[1]?.click()
    await wait()
    expect(app.chosen()).toBe('')
    options[2]?.click()
    expect(app.chosen()).toBe('settings')
  })

  it('finds words in any order, without case and accents, and keywords', async () => {
    const { active, groups, status, type } = await setup()
    expect(await type('LOANS ren')).toEqual(['Renew loans'])
    expect(active()).toBe('Renew loans')
    expect(groups()).toEqual(['Loans'])
    expect(status()).toBe('1 result')
    expect(await type('kaytt')).toEqual(['Käyttäjän settings'])
    expect(active()).toBe('Käyttäjän settings')
    expect(await type('profile')).toEqual(['Käyttäjän settings'])
  })

  it('says when there is nothing', async () => {
    const { app, input, press, status, type } = await setup()
    expect(await type('zzz')).toEqual([])
    expect(status()).toBe('No results')
    expect(input.hasAttribute('aria-activedescendant')).toBe(false)
    await press('Enter')
    expect(app.chosen()).toBe('')
    await type('')
    expect(status()).toBe('')
  })

  it('uses the texts of the app', async () => {
    TestBed.configureTestingModule({
      providers: [hnProvideCommandTexts({ results: () => 'Ei tuloksia' })],
    })
    const { status, type } = await setup()
    await type('zzz')
    expect(status()).toBe('Ei tuloksia')
  })
})
