import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import type { ComponentProps, MouseEvent } from 'react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { HnLink, HnLinkTextsProvider } from './index'

describe('HnLink', () => {
  it('keeps the attributes, the class and the ref of the app', () => {
    const ref = createRef<HTMLAnchorElement>()
    render(
      <HnLink ref={ref} href="#loans" className="mine" aria-current="page">
        Loans
      </HnLink>,
    )

    const link = screen.getByRole('link', { name: 'Loans' })
    expect(ref.current).toBe(link)
    expect(link.className).toBe('hn-link mine')
    expect(link.getAttribute('href')).toBe('#loans')
    expect(link.getAttribute('aria-current')).toBe('page')
    expect(link.hasAttribute('target')).toBe(false)
  })

  it('passes its props to the styles', () => {
    const { rerender } = render(<HnLink href="#loans">Loans</HnLink>)
    const link = screen.getByRole('link')
    expect(link.hasAttribute('data-size')).toBe(false)
    expect(link.hasAttribute('data-visited')).toBe(true)
    expect(link.hasAttribute('data-external')).toBe(false)

    rerender(
      <HnLink href="#loans" size="large" visited={false} external>
        Loans
      </HnLink>,
    )
    expect(link.dataset['size']).toBe('large')
    expect(link.hasAttribute('data-visited')).toBe(false)
    expect(link.hasAttribute('data-external')).toBe(true)
  })

  it('says that it opens a new tab or another site', () => {
    const { rerender } = render(
      <HnLink href="#loans" target="_blank">
        Loans
      </HnLink>,
    )
    const link = screen.getByRole<HTMLAnchorElement>('link')
    expect(link.target).toBe('_blank')
    expect(link.textContent).toBe('Loans (opens in a new tab)')
    expect(link.querySelector('.hn-visually-hidden')).toBeNull()

    rerender(
      <HnLink href="#loans" external>
        Loans
      </HnLink>,
    )
    expect(link.textContent).toBe('Loans (goes to another site)')
    // People see the icon instead.
    expect(link.querySelector('.hn-visually-hidden')?.textContent).toBe(
      ' (goes to another site)',
    )
  })

  it('uses the texts of the app, and those of one link', () => {
    render(
      <HnLinkTextsProvider texts={{ newTab: 'avautuu uuteen välilehteen' }}>
        <HnLink href="#a" target="_blank">
          A
        </HnLink>
        <HnLink href="#b" target="_blank" texts={{ newTab: 'uusi' }}>
          B
        </HnLink>
      </HnLinkTextsProvider>,
    )

    expect(screen.getByRole('link', { name: /^A/ }).textContent).toBe(
      'A (avautuu uuteen välilehteen)',
    )
    expect(screen.getByRole('link', { name: /^B/ }).textContent).toBe(
      'B (uusi)',
    )
  })

  it('can be the link of a router', async () => {
    const navigate = vi.fn()
    // What the links of routers do: an ordinary link that handles its own press.
    function RouterLink({
      to,
      ...props
    }: ComponentProps<'a'> & { to: string }) {
      return (
        <a
          {...props}
          href={`/app${to}`}
          onClick={(event: MouseEvent<HTMLAnchorElement>) => {
            props.onClick?.(event)
            event.preventDefault()
            navigate(to)
          }}
        />
      )
    }
    const pressed = vi.fn()
    render(
      <HnLink render={<RouterLink to="/loans" />} onClick={pressed} external>
        Loans
      </HnLink>,
    )

    const link = screen.getByRole('link')
    expect(link.getAttribute('href')).toBe('/app/loans')
    expect(link.className).toBe('hn-link')
    expect(link.textContent).toBe('Loans (goes to another site)')
    await userEvent.click(link)
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/loans')
    expect(pressed).toHaveBeenCalledTimes(1)
  })
})
