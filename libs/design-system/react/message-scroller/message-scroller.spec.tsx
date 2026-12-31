import { act, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  HnMessageScroller,
  type HnMessageScrollerActions,
  HnMessageScrollerItem,
  type HnMessageScrollerProps,
  HnMessageScrollerTextsProvider,
} from './index'

const HEIGHT = 100
const SMALL = 60

// jsdom has no layout. Here every message has the height in `heights`, or that of a small one.
let height = HEIGHT
let heights: Record<string, number> = {}
let resize: () => void

const sizeOf = (element: Element) => {
  if (!(element instanceof HTMLElement)) return 0
  if (element.hidden) return 0
  const id = element.dataset['messageId']
  return id === undefined
    ? Number.parseFloat(element.style.blockSize) || 0
    : (heights[id] ?? SMALL)
}
const sum = (elements: Element[]) =>
  elements.reduce((total, element) => total + sizeOf(element), 0)
const isArea = (element: Element) =>
  element.classList.contains('hn-message-scroller-viewport')

beforeEach(() => {
  height = HEIGHT
  heights = {}
  const observers = new Set<() => void>()
  resize = () => {
    for (const notify of observers) notify()
  }
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(private readonly notify: () => void) {}
      observe = () => observers.add(this.notify)
      disconnect = () => observers.delete(this.notify)
    },
  )
  const tops = new WeakMap<Element, number>()
  const scrollHeight = (area: Element) =>
    Math.max(height, sum([...(area.firstElementChild?.children ?? [])]))
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(
    () => height,
  )
  vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(
    function (this: Element) {
      return scrollHeight(this)
    },
  )
  vi.spyOn(Element.prototype, 'scrollTop', 'get').mockImplementation(function (
    this: Element,
  ) {
    return Math.min(tops.get(this) ?? 0, scrollHeight(this) - height)
  })
  vi.spyOn(Element.prototype, 'scrollTop', 'set').mockImplementation(function (
    this: Element,
    top: number,
  ) {
    tops.set(this, Math.max(0, Math.min(top, scrollHeight(this) - height)))
  })
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: Element) {
      const area = this.closest('.hn-message-scroller-viewport')
      if (!area || isArea(this)) return new DOMRect(0, 0, 50, height)
      const siblings = [...(this.parentElement?.children ?? [])]
      const before = sum(siblings.slice(0, siblings.indexOf(this)))
      return new DOMRect(0, before - area.scrollTop, 50, sizeOf(this))
    },
  )
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

interface ChatProps extends HnMessageScrollerProps {
  ids?: string[]
  anchors?: string[]
}

const Chat = ({
  ids = ['a', 'b', 'c', 'd', 'e'],
  anchors = [],
  ...props
}: ChatProps) => (
  <HnMessageScroller {...props}>
    {ids.map((id) => (
      <HnMessageScrollerItem
        key={id}
        messageId={id}
        anchor={anchors.includes(id)}
      >
        {id}
      </HnMessageScrollerItem>
    ))}
  </HnMessageScroller>
)

const settle = () =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, 40)))

async function setup(first: ChatProps = {}) {
  const { rerender, unmount } = render(<Chat {...first} />)
  await settle()
  const area = screen.getByRole('region')
  let last = first
  return {
    area,
    unmount,
    async change(props: ChatProps) {
      last = { ...last, ...props }
      rerender(<Chat {...last} />)
      await settle()
    },
    async scroll(top: number) {
      area.scrollTop = top
      area.dispatchEvent(new Event('scroll'))
      await settle()
    },
    async resize() {
      resize()
      await settle()
    },
    topOf: (id: string) =>
      area.querySelector(`[data-message-id="${id}"]`)?.getBoundingClientRect()
        .top,
  }
}

const button = () => screen.queryByRole('button')

describe('HnMessageScroller', () => {
  it('is a named area with a log, which opens at the latest message', async () => {
    const { area } = await setup({ texts: { name: 'Chat' } })
    expect(area.getAttribute('aria-label')).toBe('Chat')
    expect(area.tabIndex).toBe(0)
    expect(screen.getByRole('log').textContent).toBe('abcde')
    expect(area.scrollTop).toBe(200)
    expect(button()).toBeNull()
  })

  it('follows new messages, and messages that grow', async () => {
    const page = await setup()
    await page.change({ ids: ['a', 'b', 'c', 'd', 'e', 'f'] })
    expect(page.area.scrollTop).toBe(260)

    heights = { f: 200 }
    await page.resize()
    expect(page.area.scrollTop).toBe(400)
  })

  it('stays where people read, and has a button to go to the latest message', async () => {
    const page = await setup()
    await page.scroll(60)
    await page.change({ ids: ['a', 'b', 'c', 'd', 'e', 'f'] })
    expect(page.area.scrollTop).toBe(60)
    expect(button()?.textContent).toBe('Latest message')

    act(() => button()?.click())
    expect(page.area.scrollTop).toBe(260)
    expect(button()).toBeNull()
    // The button is gone, so focus is on the messages.
    expect(document.activeElement).toBe(page.area)
  })

  it('follows again when people scroll back to the end', async () => {
    const page = await setup()
    await page.scroll(60)
    await page.scroll(200)
    expect(button()).toBeNull()
    await page.change({ ids: ['a', 'b', 'c', 'd', 'e', 'f'] })
    expect(page.area.scrollTop).toBe(260)
  })

  it('does not follow when the app does not want that', async () => {
    const page = await setup()
    await page.change({ follow: false })
    await page.change({ ids: ['a', 'b', 'c', 'd', 'e', 'f'] })
    expect(page.area.scrollTop).toBe(200)
    expect(button()).not.toBeNull()
  })

  it('keeps people at the same message when earlier ones load', async () => {
    const page = await setup({ startAt: 'start' })
    expect(page.area.scrollTop).toBe(0)
    await page.change({ ids: ['x', 'y', 'a', 'b', 'c', 'd', 'e'] })
    expect(page.topOf('a')).toBe(0)

    await page.scroll(150)
    const before = page.topOf('a')
    await page.change({ ids: ['w', 'x', 'y', 'a', 'b', 'c', 'd', 'e'] })
    expect(page.area.scrollTop).toBe(210)
    expect(page.topOf('a')).toBe(before)
  })

  it('moves a new message with an anchor to the top, and keeps it there', async () => {
    heights = { f: 20 }
    const page = await setup({ anchors: ['f'] })
    await page.change({ ids: ['a', 'b', 'c', 'd', 'e', 'f'] })
    // A part of the message before it stays visible.
    expect(page.topOf('f')).toBe(64)
    expect(button()).toBeNull()

    // The answer comes, and grows until it does not fit.
    await page.change({ ids: ['a', 'b', 'c', 'd', 'e', 'f', 'g'] })
    await page.resize()
    expect(page.topOf('f')).toBe(64)
    heights = { f: 20, g: 300 }
    await page.resize()
    expect(page.topOf('f')).toBe(64)
    expect(button()).not.toBeNull()

    // People can still leave it.
    await page.scroll(0)
    heights = { f: 20, g: 400 }
    await page.resize()
    expect(page.area.scrollTop).toBe(0)
  })

  it('opens at the last anchor, unless everything after it fits', async () => {
    heights = { d: 300 }
    const page = await setup({ startAt: 'last-anchor', anchors: ['b', 'c'] })
    expect(page.topOf('c')).toBe(64)
    page.unmount()

    heights = { c: 30, d: 30, e: 30 }
    const short = await setup({ startAt: 'last-anchor', anchors: ['b', 'c'] })
    expect(short.area.scrollTop).toBe(110)
    expect(button()).toBeNull()
  })

  it('opens again when every message is another one', async () => {
    const page = await setup()
    await page.scroll(0)
    await page.change({ ids: ['1', '2', '3', '4'] })
    expect(page.area.scrollTop).toBe(140)
  })

  it('goes to a message', async () => {
    const actionsRef = createRef<HnMessageScrollerActions>()
    const page = await setup({ actionsRef })
    let isFound = actionsRef.current?.scrollToMessage('b')
    expect(isFound).toBe(true)
    expect(page.area.scrollTop).toBe(60)
    isFound = actionsRef.current?.scrollToMessage('unknown')
    expect(isFound).toBe(false)

    // Also to the last one, which then does not follow new ones.
    act(() => void actionsRef.current?.scrollToMessage('e'))
    expect(page.topOf('e')).toBe(0)
    await page.change({ ids: ['a', 'b', 'c', 'd', 'e', 'f', 'g'] })
    expect(page.topOf('e')).toBe(0)

    act(() => actionsRef.current?.scrollToEnd())
    expect(page.area.scrollTop).toBe(320)
    await page.change({ ids: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] })
    expect(page.area.scrollTop).toBe(380)
  })

  it('opens when it was hidden at first', async () => {
    height = 0
    const page = await setup()
    height = HEIGHT
    await page.resize()
    expect(page.area.scrollTop).toBe(200)
  })

  it('is not a stop for the keyboard while all messages fit', async () => {
    const page = await setup({ ids: ['a'], startAt: 'start' })
    expect(page.area.tabIndex).toBe(-1)
    // People are at the end, so it follows.
    await page.change({ ids: ['a', 'b', 'c'] })
    expect(page.area.tabIndex).toBe(0)
    expect(page.area.scrollTop).toBe(80)
  })

  it('takes texts from a provider', async () => {
    render(
      <HnMessageScrollerTextsProvider texts={{ latest: 'Uusin viesti' }}>
        <Chat startAt="start" />
      </HnMessageScrollerTextsProvider>,
    )
    await settle()
    expect(button()?.textContent).toBe('Uusin viesti')
  })
})
