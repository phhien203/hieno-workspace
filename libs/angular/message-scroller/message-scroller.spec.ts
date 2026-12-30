import { Component, signal, viewChild } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  HnMessageScroller,
  HnMessageScrollerItem,
  hnProvideMessageScrollerTexts,
} from './index'

const HEIGHT = 100
const ITEM = 60

@Component({
  imports: [HnMessageScroller, HnMessageScrollerItem],
  template: `
    <hn-message-scroller [follow]="follow()" [texts]="{ name: 'Chat' }">
      @for (id of ids(); track id) {
        <p [hnMessageScrollerItem]="id" [anchor]="id === anchor()">{{ id }}</p>
      }
    </hn-message-scroller>
  `,
})
class Host {
  readonly ids = signal(['a', 'b', 'c', 'd', 'e'])
  readonly follow = signal(true)
  readonly anchor = signal('')
  readonly scroller = viewChild.required(HnMessageScroller)
}

// jsdom has no layout. Here every message is as high as the others.
beforeEach(() => {
  const area = (element: Element) =>
    element.closest('.hn-message-scroller-viewport')
  const count = (element: Element) =>
    element.querySelectorAll('[data-message-id]').length
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(HEIGHT)
  vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(
    function (this: Element) {
      return count(this) * ITEM
    },
  )
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: Element) {
      const viewport = area(this)
      if (!viewport || viewport === this) return new DOMRect(0, 0, 50, HEIGHT)
      const index = Array.from(this.parentElement?.children ?? []).indexOf(this)
      return new DOMRect(0, index * ITEM - viewport.scrollTop, 50, ITEM)
    },
  )
  Element.prototype.scrollTo = function (this: Element, options) {
    this.scrollTop = (options as ScrollToOptions).top ?? 0
    this.dispatchEvent(new Event('scroll'))
  } as Element['scrollTo']
})

afterEach(() => {
  vi.restoreAllMocks()
  Reflect.deleteProperty(Element.prototype, 'scrollTo')
})

async function setup() {
  const fixture = TestBed.createComponent(Host)
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  // The first frame measures the area.
  const settle = async () => {
    await fixture.whenStable()
    await new Promise((resolve) => setTimeout(resolve, 40))
    await fixture.whenStable()
  }
  await settle()
  const area = host.querySelector('[role=region]') as HTMLElement
  return {
    app: fixture.componentInstance,
    area,
    button: () => host.querySelector('button'),
    async scrollUp(top: number) {
      area.dispatchEvent(new Event('wheel'))
      area.scrollTop = top
      area.dispatchEvent(new Event('scroll'))
      await settle()
    },
    settle,
  }
}

describe('HnMessageScroller', () => {
  it('is a named area with a log, which opens at the latest message', async () => {
    const { area, button } = await setup()

    expect(area.getAttribute('aria-label')).toBe('Chat')
    expect(area.tabIndex).toBe(0)
    expect(area.querySelector('[role=log]')?.textContent).toContain('a')
    expect(area.scrollTop).toBe(200)
    expect(button()).toBeNull()
  })

  it('follows new messages', async () => {
    const { app, area, settle } = await setup()
    app.ids.update((ids) => [...ids, 'f'])
    await settle()
    expect(area.scrollTop).toBe(260)
  })

  it('stays where people read, and has a button to go to the latest message', async () => {
    const { app, area, button, scrollUp, settle } = await setup()
    await scrollUp(60)
    app.ids.update((ids) => [...ids, 'f'])
    await settle()
    expect(area.scrollTop).toBe(60)
    expect(button()?.textContent?.trim()).toBe('Latest message')

    button()?.click()
    await settle()
    expect(area.scrollTop).toBe(260)
    expect(button()).toBeNull()
    // The button is gone, so focus is on the messages.
    expect(document.activeElement).toBe(area)
  })

  it('does not follow when the app does not want that', async () => {
    const { app, area, settle } = await setup()
    app.follow.set(false)
    app.ids.update((ids) => [...ids, 'f'])
    await settle()
    expect(area.scrollTop).toBe(200)
  })

  it('moves a new message with an anchor to the top', async () => {
    const { app, area, settle } = await setup()
    app.anchor.set('f')
    app.ids.update((ids) => [...ids, 'f', 'g', 'h'])
    await settle()
    const message = area.querySelector('[data-message-id=f]') as HTMLElement
    const { top } = message.getBoundingClientRect()
    expect(top).toBeGreaterThanOrEqual(0)
    // Brain leaves a part of the message before it visible.
    expect(top).toBeLessThanOrEqual(64)
    expect(area.scrollTop).toBeLessThan(8 * ITEM - HEIGHT)
  })

  it('goes to a message', async () => {
    const { app, area, settle } = await setup()
    expect(app.scroller().scrollToMessage('b')).toBe(true)
    await settle()
    expect(area.scrollTop).toBe(60)
    expect(app.scroller().scrollToMessage('unknown')).toBe(false)

    app.scroller().scrollToEnd()
    await settle()
    expect(area.scrollTop).toBe(200)
  })

  it('is not a stop for the keyboard while all messages fit', async () => {
    const { app, area, settle } = await setup()
    app.ids.set(['a'])
    await settle()
    expect(area.tabIndex).toBe(-1)
  })

  it('takes texts from a shared provider', async () => {
    TestBed.configureTestingModule({
      providers: [hnProvideMessageScrollerTexts({ latest: 'Uusin viesti' })],
    })
    const { button, scrollUp } = await setup()
    await scrollUp(0)
    expect(button()?.textContent?.trim()).toBe('Uusin viesti')
  })
})
