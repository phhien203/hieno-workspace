import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { afterEach, describe, expect, it } from 'vitest'
import {
  HnMenu,
  HnMenuFor,
  HnMenuGroup,
  HnMenuItem,
  HnMenuItemCheckbox,
  HnMenuItemRadio,
  HnMenuRadioGroup,
} from './index'

@Component({
  imports: [
    HnMenu,
    HnMenuFor,
    HnMenuGroup,
    HnMenuItem,
    HnMenuItemCheckbox,
    HnMenuItemRadio,
    HnMenuRadioGroup,
  ],
  template: `
    <div [dir]="direction()" lang="ar">
      <button type="button" [hnMenuFor]="actions">Actions</button>
    </div>
    <ng-template #actions>
      <div hnMenu>
        <button hnMenuItem type="button" (click)="done.set('rename')">
          Rename
        </button>
        <button hnMenuItem type="button" disabled (click)="done.set('move')">
          Move
        </button>
        <button hnMenuItem type="button" [hnMenuFor]="share">Share</button>
        <div hnMenuGroup label="View">
          <button hnMenuItemCheckbox type="button" [(checked)]="covers">
            Covers
          </button>
        </div>
        <div hnMenuRadioGroup label="Sort by" [(value)]="order">
          <button hnMenuItemRadio="name" type="button">Name</button>
          <button hnMenuItemRadio="date" type="button">Date</button>
        </div>
      </div>
    </ng-template>
    <ng-template #share>
      <div hnMenu>
        <button hnMenuItem type="button" (click)="done.set('email')">
          Email
        </button>
      </div>
    </ng-template>
  `,
})
class Host {
  readonly done = signal('')
  readonly covers = signal(false)
  readonly order = signal('name')
  readonly direction = signal<'ltr' | 'rtl'>('ltr')
}

const KEYS: Record<string, number> = {
  ArrowDown: 40,
  ArrowLeft: 37,
  ArrowRight: 39,
  ArrowUp: 38,
  End: 35,
  Escape: 27,
}
const menus = () => [...document.querySelectorAll<HTMLElement>('[role=menu]')]
const focused = () => document.activeElement?.textContent?.trim()
const item = (name: string) =>
  [
    ...document.querySelectorAll<HTMLElement>('[role=menu] [role^=menuitem]'),
  ].find((element) => element.textContent?.trim() === name)

async function setup(direction: 'ltr' | 'rtl' = 'ltr') {
  const fixture = TestBed.createComponent(Host)
  fixture.componentInstance.direction.set(direction)
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  await fixture.whenStable()
  const button = host.querySelector('button') as HTMLButtonElement
  return {
    app: fixture.componentInstance,
    button,
    press: async (target: HTMLElement | undefined) => {
      target?.click()
      await fixture.whenStable()
    },
    key: async (key: string) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true })
      Object.defineProperty(event, 'keyCode', { value: KEYS[key] })
      document.activeElement?.dispatchEvent(event)
      await fixture.whenStable()
      return focused()
    },
  }
}

describe('HnMenu', () => {
  afterEach(() => TestBed.resetTestingModule())

  it('opens from its button, with a name, a direction and a language', async () => {
    const { button, press } = await setup('rtl')
    expect(button.getAttribute('aria-haspopup')).toBe('menu')
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(menus()).toHaveLength(0)

    await press(button)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(menus()[0]?.ariaLabel).toBe('Actions')
    expect(menus()[0]?.lang).toBe('ar')
    expect(menus()[0]?.closest('[dir]')?.getAttribute('dir')).toBe('rtl')
    expect(focused()).toBe('Rename')
  })

  it('does what people choose, closes and gives focus back', async () => {
    const { app, button, press } = await setup()
    await press(button)
    await press(item('Rename'))
    expect(app.done()).toBe('rename')
    expect(menus()).toHaveLength(0)
    expect(document.activeElement).toBe(button)
  })

  it('has disabled items that people can find but not choose', async () => {
    const { app, button, key, press } = await setup()
    await press(button)
    expect(await key('ArrowDown')).toBe('Move')
    expect(item('Move')?.getAttribute('aria-disabled')).toBe('true')
    expect(item('Move')?.hasAttribute('disabled')).toBe(false)
    await press(item('Move'))
    expect(app.done()).toBe('')
    expect(menus()).toHaveLength(1)
  })

  it('opens and closes a submenu with the arrow keys', async () => {
    const { button, key, press } = await setup()
    await press(button)
    item('Share')?.focus()
    expect(await key('ArrowRight')).toBe('Email')
    expect(menus()).toHaveLength(2)
    expect(menus()[1]?.ariaLabel).toBe('Share')
    expect(await key('ArrowLeft')).toBe('Share')
    expect(menus()).toHaveLength(1)
    expect(await key('Escape')).toBe('Actions')
    expect(menus()).toHaveLength(0)
  })

  it('uses the other arrow keys in text from right to left', async () => {
    const { button, key, press } = await setup('rtl')
    await press(button)
    item('Share')?.focus()
    expect(await key('ArrowRight')).toBe('Share')
    expect(await key('ArrowLeft')).toBe('Email')
  })

  it('has items that people turn on and off', async () => {
    const { app, button, press } = await setup()
    await press(button)
    const covers = item('Covers')
    expect(covers?.getAttribute('role')).toBe('menuitemcheckbox')
    expect(covers?.getAttribute('aria-checked')).toBe('false')
    await press(covers)
    expect(app.covers()).toBe(true)
    await press(button)
    expect(item('Covers')?.getAttribute('aria-checked')).toBe('true')
  })

  it('has items of which one is chosen, in a group with a name', async () => {
    const { app, button, press } = await setup()
    await press(button)
    const date = item('Date')
    const group = date?.closest('[role=group]')
    expect(
      document
        .getElementById(group?.getAttribute('aria-labelledby') ?? '')
        ?.textContent?.trim(),
    ).toBe('Sort by')
    expect(date?.getAttribute('role')).toBe('menuitemradio')
    expect(item('Name')?.getAttribute('aria-checked')).toBe('true')
    await press(date)
    expect(app.order()).toBe('date')
    await press(button)
    expect(item('Name')?.getAttribute('aria-checked')).toBe('false')
    expect(item('Date')?.getAttribute('aria-checked')).toBe('true')
  })
})
