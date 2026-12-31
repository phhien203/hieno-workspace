import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  HnSideNavigation,
  HnSideNavigationGroup,
  HnSideNavigationLink,
} from './index'

describe('HnSideNavigation', () => {
  it('has a button that opens it on a small screen, and closes after a choice', async () => {
    render(
      <HnSideNavigation label="In this section" className="mine">
        <ul>
          <li>
            <HnSideNavigationLink href="#all" iconStart={<svg />}>
              All
            </HnSideNavigationLink>
          </li>
        </ul>
      </HnSideNavigation>,
    )
    const navigation = screen.getByRole('navigation', {
      name: 'In this section',
    })
    const toggle = screen.getByRole('button', { name: 'In this section' })
    const link = screen.getByRole('link', { name: 'All' })
    expect(navigation.closest('.hn-side-navigation.mine')).not.toBeNull()
    expect(link.querySelector('svg')?.parentElement?.ariaHidden).toBe('true')
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(toggle.getAttribute('aria-controls')).toBe(navigation.id)
    expect(navigation.hasAttribute('data-open')).toBe(false)

    await userEvent.click(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(navigation.hasAttribute('data-open')).toBe(true)

    await userEvent.click(link)
    expect(navigation.hasAttribute('data-open')).toBe(false)
    expect(document.activeElement).toBe(toggle)
  })

  it('opens and closes a group, with and without the app', async () => {
    const changed = vi.fn()
    const group = (open?: boolean) => (
      <HnSideNavigationGroup label="Loans" open={open} onOpenChange={changed}>
        <a href="#renew">Renew</a>
      </HnSideNavigationGroup>
    )
    const { unmount } = render(group())
    const button = screen.getByRole('button', { name: 'Loans' })
    expect(screen.queryByRole('link')).toBeNull()
    await userEvent.click(button)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(screen.queryByRole('link')).not.toBeNull()
    unmount()

    const controlled = render(group(false))
    await userEvent.click(screen.getByRole('button'))
    expect(changed).toHaveBeenLastCalledWith(true)
    expect(screen.queryByRole('link')).toBeNull()
    controlled.rerender(group(true))
    expect(screen.queryByRole('link')).not.toBeNull()
  })
})
