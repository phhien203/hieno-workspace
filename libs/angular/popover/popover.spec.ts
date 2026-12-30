import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { afterEach, describe, expect, it } from 'vitest'
import { hnProvideDialogTexts } from '../dialog'
import { HnPopover, HnPopoverFor } from './index'

@Component({
  imports: [HnPopover, HnPopoverFor],
  template: `
    <div dir="rtl" lang="ar">
      <button type="button" [hnPopoverFor]="filters">Filters</button>
      <hn-popover #filters heading="Filter the books" [(open)]="open">
        <a href="#top">Clear</a>
      </hn-popover>
    </div>
  `,
})
class Host {
  readonly open = signal(false)
}

const dialog = () => document.querySelector<HTMLElement>('[role=dialog]')

async function setup() {
  const fixture = TestBed.createComponent(Host)
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  await fixture.whenStable()
  const button = host.querySelector('button') as HTMLButtonElement
  return {
    app: fixture.componentInstance,
    button,
    fixture,
    press: async (target: HTMLElement | null | undefined) => {
      target?.click()
      await fixture.whenStable()
      await fixture.whenStable()
    },
  }
}

describe('HnPopover', () => {
  afterEach(() => TestBed.resetTestingModule())

  it('opens and closes with its button', async () => {
    const { app, button, press } = await setup()
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(button.getAttribute('aria-haspopup')).toBe('dialog')
    expect(dialog()).toBeNull()

    await press(button)
    expect(app.open()).toBe(true)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(
      document.getElementById(button.getAttribute('aria-controls') ?? '')
        ?.textContent,
    ).toContain('Clear')

    await press(button)
    expect(app.open()).toBe(false)
    await expect.poll(dialog).toBeNull()
  })

  it('has the name of its heading, and does not block the page', async () => {
    const { button, press } = await setup()
    await press(button)
    const id = dialog()?.getAttribute('aria-labelledby') ?? ''
    expect(document.getElementById(id)?.textContent?.trim()).toBe(
      'Filter the books',
    )
    expect(dialog()?.hasAttribute('aria-modal')).toBe(false)
  })

  it('moves focus to its heading, and back when it closes', async () => {
    const { button, press } = await setup()
    button.focus()
    await press(button)
    await expect.poll(() => document.activeElement?.tagName).toBe('H2')

    await press(dialog()?.querySelector('button'))
    await expect.poll(dialog).toBeNull()
    expect(document.activeElement).toBe(button)
  })

  it('closes when people tab out of it', async () => {
    const { app, button, press } = await setup()
    button.focus()
    await press(button)
    const ends = dialog()?.querySelectorAll<HTMLElement>('.hn-popover-end')
    expect(ends).toHaveLength(2)
    ends?.[1]?.focus()
    await expect.poll(dialog).toBeNull()
    expect(app.open()).toBe(false)
    expect(document.activeElement).toBe(button)
  })

  it('opens from the app, with the direction, language and texts around it', async () => {
    TestBed.configureTestingModule({
      providers: [hnProvideDialogTexts({ close: 'Sulje' })],
    })
    const { app, fixture } = await setup()
    app.open.set(true)
    await fixture.whenStable()
    await expect.poll(dialog).toBeTruthy()
    const panel = dialog()
    expect(panel?.dir).toBe('rtl')
    expect(panel?.lang).toBe('ar')
    expect(panel?.querySelector('button')?.ariaLabel).toBe('Sulje')
  })
})
