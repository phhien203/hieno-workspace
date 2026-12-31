import { fireEvent, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  HnPagination,
  type HnPaginationProps,
  HnPaginationTextsProvider,
} from './index'

function setup(props: Partial<HnPaginationProps> = {}) {
  const onPageChange = vi.fn()
  const element = (more?: Partial<HnPaginationProps>) => (
    <HnPagination
      pageCount={9}
      onPageChange={onPageChange}
      {...props}
      {...more}
    />
  )
  const { container, rerender } = render(element())
  const step = (name: 'previous' | 'next') =>
    container.querySelector(`[data-step=${name}]`) as HTMLElement
  return {
    container,
    onPageChange,
    step,
    update: (more: Partial<HnPaginationProps>) => rerender(element(more)),
    named: (name: string) => screen.getByLabelText(name),
    current: () => container.querySelector('[aria-current=page]')?.textContent,
    items: () =>
      [...container.querySelectorAll('li')]
        .map((item) => item.textContent)
        .join(' '),
  }
}

describe('HnPagination', () => {
  it.each([
    [1, 9, 1, '1 2 3 4 5 … 9'],
    [4, 9, 1, '1 2 3 4 5 … 9'],
    [5, 9, 1, '1 … 4 5 6 … 9'],
    [6, 9, 1, '1 … 5 6 7 8 9'],
    [9, 9, 1, '1 … 5 6 7 8 9'],
    [2, 3, 1, '1 2 3'],
    [1, 1, 1, '1'],
    [4, 7, 1, '1 2 3 4 5 6 7'],
    [10, 20, 2, '1 … 8 9 10 11 12 … 20'],
    [5, 9, -1, '1 … 5 … 9'],
    [5, 9, 1.5, '1 … 4 5 6 … 9'],
  ])(
    'on page %i of %i with %d siblings shows %4$s',
    (defaultPage, pageCount, siblingCount, expected) => {
      const { items } = setup({ defaultPage, pageCount, siblingCount })

      expect(items()).toBe(expected)
    },
  )

  it('goes to another page, says so, and keeps focus', async () => {
    const { current, named, onPageChange, step } = setup()
    const status = screen.getByRole('status')
    expect(status.textContent).toBe('')

    await userEvent.click(named('Page 5'))
    expect(onPageChange).toHaveBeenLastCalledWith(5)
    expect(current()).toBe('5')
    expect(document.activeElement).toBe(named('Page 5'))
    expect(status.textContent).toBe('Page 5 is open')

    await userEvent.click(step('next'))
    expect(current()).toBe('6')
    await userEvent.click(step('previous'))
    expect(current()).toBe('5')
    await userEvent.click(named('Page 5'))
    expect(onPageChange).toHaveBeenCalledTimes(3)
  })

  it('leaves the page to the app when the app sets it', async () => {
    const { current, named, onPageChange, update } = setup({ page: 1 })
    await userEvent.click(named('Page 3'))
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(3)
    expect(current()).toBe('1')

    update({ page: 3 })
    expect(current()).toBe('3')
  })

  it('cannot go before the first or after the last page', async () => {
    const { current, onPageChange, step } = setup({ pageCount: 2 })
    expect(step('previous').getAttribute('aria-disabled')).toBe('true')
    await userEvent.click(step('previous'))
    expect(onPageChange).not.toHaveBeenCalled()

    await userEvent.click(step('next'))
    expect(current()).toBe('2')
    expect(step('next').getAttribute('aria-disabled')).toBe('true')
    expect(step('previous').hasAttribute('aria-disabled')).toBe(false)
    expect(document.activeElement).toBe(step('next'))
  })

  it('has links with addresses, which a plain click does not load', () => {
    const { named, onPageChange, step } = setup({
      pageCount: 3,
      pageHref: (page) => `/books?page=${page}`,
    })
    const link = named('Page 2')
    expect(link.localName).toBe('a')
    expect(link.getAttribute('href')).toBe('/books?page=2')
    expect(step('next').getAttribute('href')).toBe('/books?page=2')
    expect(step('previous').hasAttribute('href')).toBe(false)
    expect(step('previous').getAttribute('role')).toBe('link')

    // fireEvent returns whether nobody prevented it. Ctrl opens a new tab.
    expect(fireEvent.click(link, { ctrlKey: true })).toBe(true)
    expect(onPageChange).not.toHaveBeenCalled()
    expect(fireEvent.click(link)).toBe(false)
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(2)
  })

  it('lets the links of a router go to the page, and keeps focus at the end', () => {
    const { named, onPageChange, step } = setup({
      pageCount: 2,
      renderLink: (page) => <a href={`#page-${page}`} data-router="" />,
    })
    const link = named('Page 2')
    expect(link.getAttribute('href')).toBe('#page-2')
    expect(link.hasAttribute('data-router')).toBe(true)
    expect(fireEvent.click(step('previous'))).toBe(false)
    expect(onPageChange).not.toHaveBeenCalled()

    const next = step('next')
    next.focus()
    expect(fireEvent.click(next)).toBe(true)
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(2)
    expect(step('next')).toBe(next)
    expect(next.getAttribute('aria-disabled')).toBe('true')
    expect(document.activeElement).toBe(next)
  })

  it('shows the last page when there are fewer pages than before', async () => {
    const { current, onPageChange, step } = setup({
      defaultPage: 10,
      pageCount: 3,
    })
    expect(current()).toBe('3')
    await userEvent.click(step('previous'))
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(2)
  })

  it('shows nothing without pages', () => {
    setup({ pageCount: 0 })

    expect(screen.queryByRole('navigation')).toBeNull()
  })

  it('uses the texts of the app, and names only the navigation', () => {
    const { container } = render(
      <HnPaginationTextsProvider texts={{ next: 'Seuraava' }}>
        <HnPagination
          pageCount={2}
          aria-label="Books"
          texts={{ previous: 'Edellinen' }}
        />
      </HnPaginationTextsProvider>,
    )

    screen.getByRole('button', { name: 'Seuraava' })
    screen.getByRole('button', { name: 'Edellinen' })
    screen.getByRole('navigation', { name: 'Books' })
    expect(container.firstElementChild?.hasAttribute('aria-label')).toBe(false)
  })
})
