import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { HnPagination, hnProvidePaginationTexts } from './index'

@Component({
  imports: [HnPagination],
  template: `
    <hn-pagination
      [pageCount]="pageCount()"
      [pageHref]="pageHref()"
      [siblingCount]="siblingCount()"
      [(page)]="page"
    />
  `,
})
class Host {
  readonly page = signal(1)
  readonly pageCount = signal(9)
  readonly siblingCount = signal(1)
  readonly pageHref = signal<((page: number) => string) | undefined>(undefined)
}

async function setup(page = 1, pageCount = 9) {
  const fixture = TestBed.createComponent(Host)
  const app = fixture.componentInstance
  app.page.set(page)
  app.pageCount.set(pageCount)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  const query = <T extends HTMLElement>(selector: string) =>
    host.querySelector<T>(selector) as T
  return {
    app,
    fixture,
    host,
    items: () =>
      [...host.querySelectorAll('li')]
        .map((item) => item.textContent?.trim())
        .join(' '),
    named: (name: string) => query(`[aria-label="${name}"]`),
    query,
    step: (name: 'previous' | 'next') => query(`[data-step=${name}]`),
  }
}

describe('HnPagination', () => {
  it.each([
    [1, 9, '1 2 3 4 5 … 9'],
    [4, 9, '1 2 3 4 5 … 9'],
    [5, 9, '1 … 4 5 6 … 9'],
    [6, 9, '1 … 5 6 7 8 9'],
    [9, 9, '1 … 5 6 7 8 9'],
    [2, 3, '1 2 3'],
    [1, 1, '1'],
    [4, 7, '1 2 3 4 5 6 7'],
  ])('on page %i of %i shows %s', async (page, pageCount, expected) => {
    const { items } = await setup(page, pageCount)

    expect(items()).toBe(expected)
  })

  it('shows more pages around the current one', async () => {
    const { app, fixture, items } = await setup(10, 20)
    app.siblingCount.set(2)
    await fixture.whenStable()

    expect(items()).toBe('1 … 8 9 10 11 12 … 20')
  })

  it('names the navigation, the pages and the current page', async () => {
    const { named, query } = await setup(2)

    expect(query('nav').getAttribute('aria-label')).toBe('Pagination')
    expect(named('Page 2').getAttribute('aria-current')).toBe('page')
    expect(named('Page 3').hasAttribute('aria-current')).toBe(false)
  })

  it('goes to another page, says so, and keeps focus', async () => {
    const { app, fixture, named, query, step } = await setup(1)
    const status = query('[role=status]')
    expect(status.textContent?.trim()).toBe('')

    named('Page 5').focus()
    named('Page 5').click()
    await fixture.whenStable()
    expect(app.page()).toBe(5)
    expect(document.activeElement).toBe(named('Page 5'))
    expect(status.textContent?.trim()).toBe('Page 5 is open')

    step('next').click()
    await fixture.whenStable()
    expect(app.page()).toBe(6)
    step('previous').click()
    await fixture.whenStable()
    expect(app.page()).toBe(5)
  })

  it('cannot go before the first or after the last page', async () => {
    const { app, fixture, step } = await setup(1, 2)
    expect(step('previous').getAttribute('aria-disabled')).toBe('true')
    step('previous').click()
    expect(app.page()).toBe(1)

    step('next').focus()
    step('next').click()
    await fixture.whenStable()
    expect(app.page()).toBe(2)
    expect(step('next').getAttribute('aria-disabled')).toBe('true')
    expect(step('previous').hasAttribute('aria-disabled')).toBe(false)
    expect(document.activeElement).toBe(step('next'))
  })

  it('has links with addresses, which a plain click does not load', async () => {
    const { app, fixture, named, step } = await setup(1, 3)
    app.pageHref.set((page) => `/books?page=${page}`)
    await fixture.whenStable()
    const link = named('Page 2')
    expect(link.localName).toBe('a')
    expect(link.getAttribute('href')).toBe('/books?page=2')
    expect(step('next').getAttribute('href')).toBe('/books?page=2')
    expect(step('previous').hasAttribute('href')).toBe(false)

    const press = (init: MouseEventInit) => {
      const event = new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        ...init,
      })
      // jsdom cannot go to another page.
      document.addEventListener(
        'click',
        () => {
          isPrevented = event.defaultPrevented
          event.preventDefault()
        },
        { once: true },
      )
      let isPrevented = false
      link.dispatchEvent(event)
      return isPrevented
    }
    // This opens a new tab.
    expect(press({ ctrlKey: true })).toBe(false)
    expect(app.page()).toBe(1)
    expect(press({})).toBe(true)
    expect(app.page()).toBe(2)
  })

  it('shows the last page when there are fewer pages than before', async () => {
    const { app, fixture, named, step } = await setup(10, 3)
    expect(named('Page 3').getAttribute('aria-current')).toBe('page')
    expect(step('previous').getAttribute('aria-disabled')).toBeNull()

    step('previous').click()
    await fixture.whenStable()
    expect(app.page()).toBe(2)
  })

  it.each([
    [-1, '1 … 5 … 9'],
    [1.5, '1 … 4 5 6 … 9'],
  ])('shows whole pages with %d siblings', async (count, expected) => {
    const { app, fixture, items } = await setup(5)
    app.siblingCount.set(count)
    await fixture.whenStable()

    expect(items()).toBe(expected)
  })

  it('shows nothing without pages', async () => {
    const { query } = await setup(1, 0)

    expect(query('nav')).toBeNull()
  })

  it('uses the texts of the app', async () => {
    TestBed.configureTestingModule({
      providers: [hnProvidePaginationTexts({ next: 'Seuraava' })],
    })
    const { step } = await setup()

    expect(step('next').textContent?.trim()).toBe('Seuraava')
  })
})
