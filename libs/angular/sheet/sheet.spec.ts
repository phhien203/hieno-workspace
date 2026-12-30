import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { afterEach, describe, expect, it } from 'vitest'
import { HnDialogActions } from '../dialog'
import { HnSheet, type HnSheetSide } from './index'

@Component({
  imports: [HnDialogActions, HnSheet],
  template: `
    <hn-sheet
      heading="Filters"
      aria-describedby="about"
      [dismissible]="dismissible()"
      [side]="side()"
      [texts]="{ close: 'Sulje' }"
      [(open)]="open"
    >
      <p id="about">Choose what you see.</p>
      <div hnDialogActions><button type="button">Show</button></div>
    </hn-sheet>
  `,
})
class Host {
  readonly open = signal(true)
  readonly side = signal<HnSheetSide>('end')
  readonly dismissible = signal(true)
}

const dialog = () => document.querySelector<HTMLElement>('[role=dialog]')

async function setup() {
  const fixture = TestBed.createComponent(Host)
  document.body.append(fixture.nativeElement)
  await fixture.whenStable()
  await expect.poll(dialog).toBeTruthy()
  return { app: fixture.componentInstance, fixture }
}

describe('HnSheet', () => {
  afterEach(() => TestBed.resetTestingModule())

  it('is a modal dialog with a name, a description and actions', async () => {
    await setup()
    const id = dialog()?.getAttribute('aria-labelledby') ?? ''
    expect(document.getElementById(id)?.textContent?.trim()).toBe('Filters')
    expect(dialog()?.getAttribute('aria-describedby')).toBe('about')
    expect(dialog()?.getAttribute('aria-modal')).toBe('true')
    expect(
      dialog()?.querySelector('.hn-dialog > .hn-dialog-actions')?.textContent,
    ).toBe('Show')
  })

  it('is at the side that the app chooses', async () => {
    const { app, fixture } = await setup()
    const sheet = dialog()?.querySelector<HTMLElement>('.hn-dialog.hn-sheet')
    expect(sheet?.dataset['side']).toBe('end')
    app.side.set('start')
    await fixture.whenStable()
    expect(sheet?.dataset['side']).toBe('start')
  })

  it('closes with its button, and tells the app', async () => {
    const { app } = await setup()
    dialog()?.querySelector<HTMLElement>('[aria-label=Sulje]')?.click()
    await expect.poll(dialog).toBeNull()
    expect(app.open()).toBe(false)
  })

  it('can be impossible to dismiss', async () => {
    const { app, fixture } = await setup()
    app.dismissible.set(false)
    await fixture.whenStable()
    expect(dialog()?.querySelector('[aria-label=Sulje]')).toBeNull()
  })
})
