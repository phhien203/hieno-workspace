import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { afterEach, describe, expect, it } from 'vitest'
import { HnDrawer } from './index'

@Component({
  imports: [HnDrawer],
  template: `<hn-drawer
    heading="Share"
    [dismissible]="dismissible()"
    [(open)]="open"
    >Links</hn-drawer
  >`,
})
class Host {
  readonly open = signal(true)
  readonly dismissible = signal(true)
}

const dialog = () => document.querySelector<HTMLElement>('[role=dialog]')

async function setup(dismissible = true) {
  const fixture = TestBed.createComponent(Host)
  fixture.componentInstance.dismissible.set(dismissible)
  document.body.append(fixture.nativeElement)
  await fixture.whenStable()
  await expect.poll(dialog).toBeTruthy()
  const panel = dialog()?.querySelector('.hn-dialog.hn-drawer') as HTMLElement
  const handle = panel.querySelector('.hn-drawer-handle') as HTMLElement
  // jsdom has no layout and no pointer capture.
  Object.defineProperty(panel, 'offsetHeight', { value: 400 })
  if (handle) handle.setPointerCapture = () => undefined
  const pointer = async (type: string, y: number) => {
    handle.dispatchEvent(new MouseEvent(type, { bubbles: true, clientY: y }))
    await fixture.whenStable()
  }
  return { app: fixture.componentInstance, fixture, handle, panel, pointer }
}

describe('HnDrawer', () => {
  afterEach(() => TestBed.resetTestingModule())

  it('is a modal dialog with a name', async () => {
    await setup()
    const id = dialog()?.getAttribute('aria-labelledby') ?? ''
    expect(document.getElementById(id)?.textContent?.trim()).toBe('Share')
    expect(dialog()?.getAttribute('aria-modal')).toBe('true')
  })

  it('follows the pointer, and goes back after a short drag', async () => {
    const { app, panel, pointer } = await setup()
    await pointer('pointerdown', 200)
    await pointer('pointermove', 240)
    expect(panel.style.translate).toBe('0px 40px')
    await pointer('pointermove', 100)
    expect(panel.style.translate).toBe('0px')
    await pointer('pointerup', 100)
    expect(panel.style.translate).toBe('')
    expect(app.open()).toBe(true)
  })

  it('closes after people drag it far enough', async () => {
    const { app, pointer } = await setup()
    await pointer('pointerdown', 200)
    await pointer('pointermove', 320)
    await pointer('pointerup', 320)
    expect(app.open()).toBe(false)
    await expect.poll(dialog).toBeNull()
  })

  it('closes after a press outside', async () => {
    const { app } = await setup()
    document.querySelector<HTMLElement>('.hn-dialog-backdrop')?.click()
    await expect.poll(dialog).toBeNull()
    expect(app.open()).toBe(false)
  })

  it('has nothing to drag when people cannot dismiss it', async () => {
    const { app, panel } = await setup(false)
    expect(panel.querySelector('.hn-drawer-handle')).toBeNull()
    document.querySelector<HTMLElement>('.hn-dialog-backdrop')?.click()
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(app.open()).toBe(true)
  })
})
