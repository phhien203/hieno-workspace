import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import {
  HnResizable,
  HnResizableEnd,
  type HnResizableOrientation,
  HnResizableStart,
} from './index'

@Component({
  imports: [HnResizable, HnResizableEnd, HnResizableStart],
  template: `
    <div [dir]="direction()">
      <hn-resizable
        label="Width of the list"
        min="20"
        max="70"
        [orientation]="orientation()"
        [(size)]="size"
      >
        <div hnResizableStart>List</div>
        <div hnResizableEnd>Message</div>
      </hn-resizable>
    </div>
  `,
})
class Host {
  readonly size = signal(40)
  readonly direction = signal<'ltr' | 'rtl'>('ltr')
  readonly orientation = signal<HnResizableOrientation>('horizontal')
}

async function setup(change: (app: Host) => void = () => undefined) {
  const fixture = TestBed.createComponent(Host)
  change(fixture.componentInstance)
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  await fixture.whenStable()
  const root = host.querySelector('hn-resizable') as HTMLElement
  const handle = host.querySelector('[role=separator]') as HTMLElement
  // jsdom has no layout and no pointer capture.
  root.getBoundingClientRect = () => new DOMRect(0, 0, 1000, 500)
  handle.setPointerCapture = () => undefined
  const pointer = async (type: string, x: number, y = 0) => {
    handle.dispatchEvent(
      new MouseEvent(type, { bubbles: true, clientX: x, clientY: y }),
    )
    await fixture.whenStable()
  }
  return {
    app: fixture.componentInstance,
    fixture,
    handle,
    pointer,
    press: async (key: string) => {
      handle.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
      await fixture.whenStable()
      return fixture.componentInstance.size()
    },
  }
}

describe('HnResizable', () => {
  it('has a handle with a name, a value and the panel that it changes', async () => {
    const { handle } = await setup()
    expect(handle.getAttribute('aria-label')).toBe('Width of the list')
    expect(handle.getAttribute('aria-valuenow')).toBe('40')
    expect(handle.getAttribute('aria-valuemin')).toBe('20')
    expect(handle.getAttribute('aria-valuemax')).toBe('70')
    expect(handle.getAttribute('aria-orientation')).toBe('vertical')
    expect(handle.tabIndex).toBe(0)
    const panel = document.getElementById(
      handle.getAttribute('aria-controls') ?? '',
    )
    expect(panel?.textContent?.trim()).toBe('List')
  })

  it('changes the size with the keyboard, within its limits', async () => {
    const { press } = await setup()
    expect(await press('ArrowRight')).toBe(45)
    expect(await press('ArrowLeft')).toBe(40)
    expect(await press('ArrowDown')).toBe(40)
    expect(await press('End')).toBe(70)
    expect(await press('ArrowRight')).toBe(70)
    expect(await press('Home')).toBe(20)
  })

  it('goes the other way from right to left', async () => {
    const { press } = await setup((app) => app.direction.set('rtl'))
    expect(await press('ArrowLeft')).toBe(45)
  })

  it('uses the other arrow keys when the panels are below each other', async () => {
    const { handle, press } = await setup((app) =>
      app.orientation.set('vertical'),
    )
    expect(handle.getAttribute('aria-orientation')).toBe('horizontal')
    expect(await press('ArrowDown')).toBe(45)
    expect(await press('ArrowRight')).toBe(45)
  })

  it('follows the pointer while people drag', async () => {
    const { app, pointer } = await setup()
    await pointer('pointermove', 600)
    expect(app.size()).toBe(40)

    await pointer('pointerdown', 400)
    await pointer('pointermove', 600)
    expect(app.size()).toBe(60)
    await pointer('pointermove', 990)
    expect(app.size()).toBe(70)
    await pointer('pointerup', 990)
    await pointer('pointermove', 300)
    expect(app.size()).toBe(70)
  })

  it('goes to the next size after a press, for people who cannot drag', async () => {
    const { app, pointer } = await setup()
    const press = async () => {
      await pointer('pointerdown', 400)
      await pointer('pointerup', 400)
      return app.size()
    }
    expect(await press()).toBe(70)
    expect(await press()).toBe(20)
    expect(await press()).toBe(40)
  })
})
