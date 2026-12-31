import { act, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  HnCarousel,
  type HnCarouselProps,
  HnCarouselSlide,
  HnCarouselTextsProvider,
} from './index'

const WIDTH = 100

// jsdom has no layout. Here the area is 100 wide, and every slide has the same width.
let areaWidth = WIDTH
let slideWidth = WIDTH
let resize: () => void

const isArea = (element: Element) =>
  element.classList.contains('hn-carousel-scroll')

beforeEach(() => {
  areaWidth = WIDTH
  slideWidth = WIDTH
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
  const positions = new WeakMap<Element, number>()
  vi.spyOn(Element.prototype, 'scrollLeft', 'get').mockImplementation(function (
    this: Element,
  ) {
    return positions.get(this) ?? 0
  })
  vi.spyOn(Element.prototype, 'scrollLeft', 'set').mockImplementation(function (
    this: Element,
    left: number,
  ) {
    const count = this.firstElementChild?.children.length ?? 0
    const most = Math.max(0, count * slideWidth - areaWidth)
    positions.set(this, Math.max(0, Math.min(left, most)))
  })
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: Element) {
      if (isArea(this)) return new DOMRect(0, 0, areaWidth, 50)
      const area = this.closest('.hn-carousel-scroll')
      if (!area || areaWidth === 0) return new DOMRect(0, 0, 0, 0)
      const index = [...(this.parentElement?.children ?? [])].indexOf(this)
      return new DOMRect(
        index * slideWidth - area.scrollLeft,
        0,
        slideWidth,
        50,
      )
    },
  )
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const Photos = ({
  photos = ['Lake', 'Forest', 'Town'],
  ...props
}: Partial<HnCarouselProps> & { photos?: string[] }) => (
  <HnCarousel aria-label="Photos" {...props}>
    {photos.map((photo) => (
      <HnCarouselSlide key={photo}>{photo}</HnCarouselSlide>
    ))}
  </HnCarousel>
)

const area = () => document.querySelector('.hn-carousel-scroll') as HTMLElement
const status = () => screen.getByRole('status').textContent
const button = (name: string) =>
  screen.getByRole<HTMLButtonElement>('button', { name })
const scroll = (left: number) => {
  area().scrollLeft = left
  fireEvent.scroll(area())
}
/** Lets the browser tell which slides came and went. */
const settle = () => act(async () => undefined)

describe('HnCarousel', () => {
  it('is a named region with named slides', () => {
    render(<Photos className="mine" />)
    const carousel = screen.getByRole('region', { name: 'Photos' })
    expect(carousel.className).toBe('hn-carousel mine')
    expect(carousel.getAttribute('aria-roledescription')).toBe('carousel')

    const slide = screen.getByRole('group', { name: '2 of 3' })
    expect(slide.textContent).toBe('Forest')
    expect(slide.getAttribute('aria-roledescription')).toBe('slide')
    expect(status()).toBe('1 of 3')
  })

  it('has buttons that stop at the ends, and keep focus there', () => {
    const changed = vi.fn()
    render(<Photos onSelectedChange={changed} />)
    const previous = button('Previous')
    const next = button('Next')
    expect(previous.getAttribute('aria-disabled')).toBe('true')
    expect(next.getAttribute('aria-disabled')).toBeNull()

    fireEvent.click(next)
    expect(status()).toBe('2 of 3')
    expect(previous.getAttribute('aria-disabled')).toBeNull()

    fireEvent.click(next)
    expect(next.getAttribute('aria-disabled')).toBe('true')
    expect(next.disabled).toBe(false)
    fireEvent.click(next)
    fireEvent.click(previous)
    expect(changed.mock.calls).toEqual([[1], [2], [1]])
  })

  it('follows people who swipe, and the app', () => {
    const changed = vi.fn()
    function App() {
      const [selected, setSelected] = useState(0)
      return (
        <>
          <Photos
            selected={selected}
            onSelectedChange={(index) => {
              changed(index)
              setSelected(index)
            }}
          />
          <button type="button" onClick={() => setSelected(1)}>
            Forest
          </button>
        </>
      )
    }
    render(<App />)
    scroll(2 * WIDTH)
    expect(changed).toHaveBeenCalledExactlyOnceWith(2)
    expect(status()).toBe('3 of 3')

    fireEvent.click(button('Forest'))
    expect(area().scrollLeft).toBe(WIDTH)
    expect(status()).toBe('2 of 3')
  })

  it('says which slides are left when one goes away', async () => {
    slideWidth = 30
    const { rerender } = render(<Photos />)
    expect(status()).toBe('1 to 3 of 3')

    rerender(<Photos photos={['Lake', 'Forest']} />)
    await settle()
    expect(status()).toBe('1 to 2 of 2')
    expect(screen.getByRole('group', { name: '2 of 2' }).textContent).toBe(
      'Forest',
    )
  })

  it('goes to the selected slide when it was hidden at first', () => {
    areaWidth = 0
    const changed = vi.fn()
    render(<Photos defaultSelected={2} onSelectedChange={changed} />)
    expect(area().scrollLeft).toBe(0)

    areaWidth = WIDTH
    act(() => resize())
    expect(area().scrollLeft).toBe(2 * WIDTH)
    expect(changed).not.toHaveBeenCalled()
  })

  it('says the position in the HTML of the server', () => {
    const html = renderToString(<Photos defaultSelected={1} />)
    expect(html).toContain('2 of 3')
  })

  it('takes texts from a provider', () => {
    render(
      <HnCarouselTextsProvider texts={{ next: 'Seuraava' }}>
        <Photos texts={{ slide: 'kuva' }} />
      </HnCarouselTextsProvider>,
    )
    expect(button('Seuraava')).toBeTruthy()
    expect(button('Previous')).toBeTruthy()
    expect(
      screen
        .getByRole('group', { name: '1 of 3' })
        .getAttribute('aria-roledescription'),
    ).toBe('kuva')
  })
})
