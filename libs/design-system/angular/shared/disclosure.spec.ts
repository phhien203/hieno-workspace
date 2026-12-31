import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { HnDisclosure } from './index'

@Component({
  imports: [HnDisclosure],
  template: `
    <div hnDisclosurePanel="panel" [(hnDisclosure)]="open">
      <button aria-expanded="false">Another</button>
      <button aria-controls="panel" [attr.aria-expanded]="open()">Menu</button>
      <div id="panel" [style.position]="position()">
        <a href="#loans">Loans</a>
      </div>
    </div>
    <a id="after" href="#after">After</a>
  `,
})
class Host {
  readonly open = signal(true)
  readonly position = signal('absolute')
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  await fixture.whenStable()
  const [link, after] = host.querySelectorAll('a')
  if (!link || !after) throw new Error('The host did not render')
  const button = host.querySelector('[aria-controls]') as HTMLButtonElement
  return { app: fixture.componentInstance, after, button, fixture, link }
}

const press = (element: Element) =>
  element.dispatchEvent(new Event('pointerdown', { bubbles: true }))

describe('HnDisclosure', () => {
  it('closes with Escape, and moves focus to its button', async () => {
    const { app, button, link } = await setup()
    link.focus()
    link.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    )

    expect(app.open()).toBe(false)
    expect(document.activeElement).toBe(button)
  })

  it('closes when people follow a link inside it', async () => {
    const { app, button, link } = await setup()
    link.focus()
    link.click()

    expect(app.open()).toBe(false)
    expect(document.activeElement).toBe(button)
  })

  it('closes when people go somewhere else, if the panel covers the page', async () => {
    const { after, app, fixture, link } = await setup()
    link.focus()
    expect(app.open()).toBe(true)
    press(link)
    expect(app.open()).toBe(true)

    after.focus()
    expect(app.open()).toBe(false)
    await fixture.whenStable()

    app.open.set(true)
    await fixture.whenStable()
    press(after)
    expect(app.open()).toBe(false)
  })

  it('stays open when the panel is a part of the page', async () => {
    const { after, app, fixture, link } = await setup()
    app.position.set('static')
    await fixture.whenStable()

    link.focus()
    after.focus()
    press(after)
    expect(app.open()).toBe(true)
  })
})
