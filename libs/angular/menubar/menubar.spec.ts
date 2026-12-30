import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { afterEach, describe, expect, it } from 'vitest'
import { HnMenu, HnMenuFor, HnMenuItem } from '../dropdown-menu'
import { HnMenubar, HnMenubarItem } from './index'

@Component({
  imports: [HnMenu, HnMenuFor, HnMenuItem, HnMenubar, HnMenubarItem],
  template: `
    <div [dir]="direction()">
      <div hnMenubar aria-label="Editor">
        <button hnMenubarItem type="button" [hnMenuFor]="file">File</button>
        <button hnMenubarItem type="button" [hnMenuFor]="edit">Edit</button>
      </div>
    </div>
    <ng-template #file>
      <div hnMenu><button hnMenuItem type="button">New</button></div>
    </ng-template>
    <ng-template #edit>
      <div hnMenu><button hnMenuItem type="button">Undo</button></div>
    </ng-template>
  `,
})
class Host {
  readonly direction = signal<'ltr' | 'rtl'>('ltr')
}

const KEYS: Record<string, number> = {
  ArrowDown: 40,
  ArrowLeft: 37,
  ArrowRight: 39,
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  await fixture.whenStable()
  const bar = host.querySelector('[role=menubar]') as HTMLElement
  return {
    app: fixture.componentInstance,
    bar,
    fixture,
    items: [...bar.querySelectorAll('button')],
    key: async (key: string) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true })
      Object.defineProperty(event, 'keyCode', { value: KEYS[key] })
      document.activeElement?.dispatchEvent(event)
      await fixture.whenStable()
      return document.activeElement?.textContent?.trim()
    },
  }
}

describe('HnMenubar', () => {
  afterEach(() => TestBed.resetTestingModule())

  it('has a name and items that open menus', async () => {
    const { bar, items, key } = await setup()
    expect(bar.ariaLabel).toBe('Editor')
    expect(items.map((item) => item.getAttribute('role'))).toEqual([
      'menuitem',
      'menuitem',
    ])
    bar.focus()
    expect(document.activeElement).toBe(items[0])
    expect(await key('ArrowRight')).toBe('Edit')
    expect(await key('ArrowDown')).toBe('Undo')
  })

  it('starts at the button that has focus', async () => {
    const { items, key } = await setup()
    items[1]?.focus()
    expect(await key('ArrowRight')).toBe('File')
  })

  it('goes the other way after the direction of the text changes', async () => {
    const { app, bar, fixture, items, key } = await setup()
    app.direction.set('rtl')
    await fixture.whenStable()
    bar.focus()
    expect(document.activeElement).toBe(items[0])
    expect(await key('ArrowLeft')).toBe('Edit')
    expect(await key('ArrowRight')).toBe('File')
  })
})
