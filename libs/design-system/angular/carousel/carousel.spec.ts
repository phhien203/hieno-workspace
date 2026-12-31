import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it, vi } from 'vitest'
import { HnCarousel, HnCarouselSlide, hnProvideCarouselTexts } from './index'

const WIDTH = 100

@Component({
  imports: [HnCarousel, HnCarouselSlide],
  template: `
    <hn-carousel aria-label="Photos" [(selected)]="selected">
      @for (photo of photos(); track photo) {
        <hn-carousel-slide>{{ photo }}</hn-carousel-slide>
      }
    </hn-carousel>
  `,
})
class Host {
  readonly photos = signal(['Lake', 'Forest', 'Town'])
  readonly selected = signal(0)
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  fixture.detectChanges()

  // jsdom has no layout. Here every slide is as wide as the area.
  const area = host.querySelector('.hn-carousel-scroll') as HTMLElement
  const slides = () => [
    ...host.querySelectorAll<HTMLElement>('hn-carousel-slide'),
  ]
  let position = 0
  Object.defineProperties(area, {
    clientWidth: { value: WIDTH },
    scrollWidth: { get: () => slides().length * WIDTH },
    scrollLeft: {
      get: () => position,
      set: (value: number) => {
        position = Math.max(0, Math.min(value, (slides().length - 1) * WIDTH))
      },
    },
    getBoundingClientRect: { value: () => new DOMRect(0, 0, WIDTH, 50) },
  })
  for (const [index, slide] of slides().entries()) {
    slide.getBoundingClientRect = () =>
      new DOMRect(index * WIDTH - position, 0, WIDTH, 50)
  }
  const scroll = async (left = position) => {
    position = left
    area.dispatchEvent(new Event('scroll'))
    await fixture.whenStable()
  }
  await scroll()

  const button = (name: string) =>
    host.querySelector(`button[aria-label="${name}"]`) as HTMLButtonElement
  return {
    app: fixture.componentInstance,
    area,
    button,
    fixture,
    host,
    async press(name: string) {
      button(name).click()
      await scroll()
    },
    scroll,
    slides,
    status: () => host.querySelector('[role=status]')?.textContent?.trim(),
  }
}

describe('HnCarousel', () => {
  it('is a named region with named slides', async () => {
    const { host, slides, status } = await setup()
    const carousel = host.querySelector('hn-carousel')

    expect(carousel?.getAttribute('role')).toBe('region')
    expect(carousel?.getAttribute('aria-label')).toBe('Photos')
    expect(carousel?.getAttribute('aria-roledescription')).toBe('carousel')
    expect(slides()).toHaveLength(3)
    expect(slides()[1]?.getAttribute('aria-roledescription')).toBe('slide')
    expect(slides()[1]?.getAttribute('aria-label')).toBe('2 of 3')
    expect(status()).toBe('1 of 3')
  })

  it('has buttons that stop at the ends, and keep focus there', async () => {
    const page = await setup()
    const previous = page.button('Previous')
    const next = page.button('Next')
    expect(previous.getAttribute('aria-disabled')).toBe('true')
    expect(next.getAttribute('aria-disabled')).toBeNull()

    await page.press('Next')
    expect(page.app.selected()).toBe(1)
    expect(page.status()).toBe('2 of 3')
    expect(previous.getAttribute('aria-disabled')).toBeNull()

    await page.press('Next')
    expect(next.getAttribute('aria-disabled')).toBe('true')
    expect(next.disabled).toBe(false)
    await page.press('Next')
    expect(page.app.selected()).toBe(2)

    await page.press('Previous')
    expect(page.app.selected()).toBe(1)
  })

  it('follows people who swipe, and the app', async () => {
    const page = await setup()
    await page.scroll(2 * WIDTH)
    expect(page.app.selected()).toBe(2)

    page.app.selected.set(1)
    await page.fixture.whenStable()
    expect(page.area.scrollLeft).toBe(WIDTH)
  })

  it('says which slides are left when one goes away', async () => {
    const page = await setup()
    for (const [index, slide] of page.slides().entries()) {
      slide.getBoundingClientRect = () => new DOMRect(index * 30, 0, 30, 50)
    }
    await page.scroll()
    expect(page.status()).toBe('1 to 3 of 3')

    page.app.photos.set(['Lake', 'Forest'])
    await page.fixture.whenStable()
    expect(page.status()).toBe('1 to 2 of 2')
  })

  it('goes to the selected slide when it was hidden at first', async () => {
    let resize: () => void = vi.fn()
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          const before = resize
          resize = () => {
            before()
            callback()
          }
        }
        observe = vi.fn()
        disconnect = vi.fn()
      },
    )
    const fixture = TestBed.createComponent(Host)
    fixture.componentInstance.selected.set(2)
    await fixture.whenStable()
    expect(fixture.componentInstance.selected()).toBe(2)

    const host = fixture.nativeElement as HTMLElement
    const area = host.querySelector('.hn-carousel-scroll') as HTMLElement
    area.getBoundingClientRect = () => new DOMRect(0, 0, WIDTH, 50)
    host.querySelectorAll('hn-carousel-slide').forEach((slide, index) => {
      slide.getBoundingClientRect = () =>
        new DOMRect(index * WIDTH - area.scrollLeft, 0, WIDTH, 50)
    })
    resize()
    await fixture.whenStable()
    expect(fixture.componentInstance.selected()).toBe(2)
    expect(area.scrollLeft).toBe(2 * WIDTH)
    vi.unstubAllGlobals()
  })

  it('takes texts from a shared provider', async () => {
    TestBed.configureTestingModule({
      providers: [hnProvideCarouselTexts({ next: 'Seuraava' })],
    })
    const page = await setup()
    expect(page.button('Seuraava')).toBeTruthy()
    expect(page.button('Previous')).toBeTruthy()
  })
})
