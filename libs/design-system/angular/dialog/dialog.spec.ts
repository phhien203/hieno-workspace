import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { afterEach, describe, expect, it } from 'vitest'
import {
  HnDialog,
  HnDialogActions,
  type HnDialogVariant,
  hnProvideDialogTexts,
} from './index'

@Component({
  imports: [HnDialog, HnDialogActions],
  template: `
    <button type="button" (click)="open.set(true)">Delete</button>
    <div [dir]="direction()" [lang]="language()">
      <hn-dialog
        heading="Delete the application?"
        aria-describedby="consequence"
        [variant]="variant()"
        [dismissible]="dismissible()"
        [initialFocus]="initialFocus()"
        [(open)]="open"
      >
        <p id="consequence">You cannot undo this.</p>
        <div hnDialogActions>
          <button type="button" (click)="open.set(false)">Keep it</button>
        </div>
      </hn-dialog>
    </div>
  `,
})
class Host {
  readonly open = signal(false)
  readonly variant = signal<HnDialogVariant>('primary')
  readonly dismissible = signal(true)
  readonly initialFocus = signal<string | undefined>(undefined)
  readonly direction = signal('rtl')
  readonly language = signal('ar')
}

const dialog = () => document.querySelector<HTMLElement>('[role=dialog]')
const named = (name: string) =>
  [...(dialog()?.querySelectorAll('button') ?? [])].find(
    (button) => (button.ariaLabel ?? button.textContent?.trim()) === name,
  )

async function setup() {
  const fixture = TestBed.createComponent(Host)
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  await fixture.whenStable()
  const opener = host.querySelector('button') as HTMLButtonElement
  return {
    app: fixture.componentInstance,
    fixture,
    host,
    opener,
    show: async () => {
      opener.focus()
      opener.click()
      await fixture.whenStable()
      await fixture.whenStable()
    },
  }
}

const escape = () =>
  document.body.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  )

describe('HnDialog', () => {
  afterEach(() => TestBed.resetTestingModule())

  it('is not on the page until it opens', async () => {
    const { host, show } = await setup()
    expect(dialog()).toBeNull()
    expect(host.textContent).not.toContain('You cannot undo this.')

    await show()
    expect(dialog()?.textContent).toContain('You cannot undo this.')
  })

  it('is modal, with a name and a description', async () => {
    const { show } = await setup()
    await show()
    const id = dialog()?.getAttribute('aria-labelledby') ?? ''

    expect(dialog()?.getAttribute('aria-modal')).toBe('true')
    expect(document.getElementById(id)?.tagName).toBe('H2')
    expect(document.getElementById(id)?.textContent?.trim()).toBe(
      'Delete the application?',
    )
    expect(dialog()?.getAttribute('aria-describedby')).toBe('consequence')
  })

  it('moves focus to its heading, and back when it closes', async () => {
    const { app, fixture, opener, show } = await setup()
    await show()
    await expect.poll(() => document.activeElement?.tagName).toBe('H2')

    named('Keep it')?.click()
    await fixture.whenStable()
    await expect.poll(dialog).toBeNull()
    expect(app.open()).toBe(false)
    expect(document.activeElement).toBe(opener)
  })

  it('moves focus to another element when the app asks for it', async () => {
    const { app, show } = await setup()
    app.initialFocus.set('[hnDialogActions] button')
    await show()
    expect(document.activeElement).toBe(named('Keep it'))
  })

  it('closes with its button and with Escape, and tells the app', async () => {
    const { app, show } = await setup()
    await show()
    named('Close')?.click()
    await expect.poll(dialog).toBeNull()
    expect(app.open()).toBe(false)

    await show()
    expect(dialog()).toBeTruthy()
    escape()
    await expect.poll(dialog).toBeNull()
    expect(app.open()).toBe(false)
  })

  it('stays open until people choose, when they cannot dismiss it', async () => {
    const { app, show } = await setup()
    app.dismissible.set(false)
    await show()

    expect(named('Close')).toBeUndefined()
    escape()
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(dialog()).toBeTruthy()
    expect(app.open()).toBe(true)
  })

  it('stays open after a press outside, so that people do not lose their work', async () => {
    const { app, show } = await setup()
    await show()
    const backdrop = document.querySelector<HTMLElement>('.hn-dialog-backdrop')
    if (!backdrop) throw new Error('The page is not covered')
    backdrop.click()
    await new Promise((resolve) => setTimeout(resolve, 20))

    expect(app.open()).toBe(true)
  })

  it('takes the variant, direction and language', async () => {
    const { app, show } = await setup()
    app.variant.set('danger')
    await show()
    const panel = dialog()?.querySelector<HTMLElement>('.hn-dialog')

    expect(panel?.dataset['variant']).toBe('danger')
    expect(panel?.dir).toBe('rtl')
    expect(panel?.lang).toBe('ar')

    app.open.set(false)
    app.direction.set('ltr')
    app.language.set('en')
    await expect.poll(dialog).toBeNull()
    await show()
    const next = dialog()?.querySelector<HTMLElement>('.hn-dialog')
    expect(next?.dir).toBe('ltr')
    expect(next?.lang).toBe('en')
  })

  it('uses the texts of the app', async () => {
    TestBed.configureTestingModule({
      providers: [hnProvideDialogTexts({ close: 'Sulje' })],
    })
    const { show } = await setup()
    await show()
    expect(named('Sulje')).toBeTruthy()
  })
})
