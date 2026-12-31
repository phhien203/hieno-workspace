import { fireEvent, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  HnHeader,
  HnHeaderAction,
  HnHeaderActions,
  HnHeaderBar,
  HnHeaderLanguages,
  HnHeaderLink,
  HnHeaderLogo,
  HnHeaderMenu,
  HnHeaderMenuItem,
  HnHeaderNavigation,
  type HnHeaderProps,
  HnHeaderSubmenu,
  HnHeaderTextsProvider,
  HnHeaderTrigger,
  HnHeaderUniversalBar,
  HnSkipLink,
} from './index'

function Example({
  onMenuChange,
  ...props
}: HnHeaderProps & { onMenuChange?: (open: boolean) => void }) {
  return (
    <HnHeader {...props}>
      <HnHeaderBar>
        <HnHeaderLogo href="/">Library</HnHeaderLogo>
        <HnHeaderActions>
          <HnHeaderAction iconStart={<svg />}>Basket</HnHeaderAction>
          <HnHeaderMenu label="Account" onOpenChange={onMenuChange}>
            <HnHeaderMenuItem render={<button type="button" />}>
              Log out
            </HnHeaderMenuItem>
          </HnHeaderMenu>
        </HnHeaderActions>
        <HnHeaderTrigger />
        <HnHeaderLanguages aria-label="Language" />
      </HnHeaderBar>
      <HnHeaderNavigation>
        <ul>
          <li>
            <HnHeaderLink href="#loans">Loans</HnHeaderLink>
          </li>
          <li>
            <HnHeaderSubmenu label="Services">
              <HnHeaderLink href="#rooms" external>
                Rooms
              </HnHeaderLink>
            </HnHeaderSubmenu>
          </li>
        </ul>
      </HnHeaderNavigation>
    </HnHeader>
  )
}

// The window of jsdom is wide, where the button of the navigation is hidden.
const button = (name: string) =>
  screen.getByRole<HTMLButtonElement>('button', { name, hidden: true })

describe('HnHeader', () => {
  it('has the elements that the styles need', () => {
    render(
      <Example
        universalBar={<HnHeaderUniversalBar>City</HnHeaderUniversalBar>}
      />,
    )

    const header = screen.getByRole('banner')
    expect(header.firstElementChild?.className).toBe('hn-header-universal-bar')
    expect(
      header.querySelector(
        ':scope > .hn-header-content > .hn-header-bar > .hn-header-logo',
      ),
    ).not.toBeNull()
    expect(button('Basket').type).toBe('button')
    expect(
      button('Basket').querySelector('svg')?.parentElement?.ariaHidden,
    ).toBe('true')
    expect(
      screen.getByRole('list', { name: 'Language' }).getAttribute('role'),
    ).toBe('list')
  })

  it('gives a link no type of a button', () => {
    render(<HnHeaderAction render={<a href="#login" />}>Log in</HnHeaderAction>)

    expect(screen.getByRole('link').hasAttribute('type')).toBe(false)
  })

  it('opens the navigation on a small screen, one level at a time', async () => {
    render(<Example />)
    const navigation = screen.getByRole('navigation', { name: 'Main' })
    const toggle = button('Menu')
    expect(toggle.getAttribute('aria-controls')).toBe(navigation.id)
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(navigation.hasAttribute('data-open')).toBe(false)
    toggle.style.display = 'flex'

    await userEvent.click(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(navigation.hasAttribute('data-open')).toBe(true)
    await userEvent.click(button('Services'))
    expect(screen.getByRole('link', { name: /^Rooms/ }).textContent).toBe(
      'Rooms (goes to another site)',
    )

    // The first press closes the submenu, and the second one the navigation.
    await userEvent.keyboard('{Escape}')
    expect(button('Services').getAttribute('aria-expanded')).toBe('false')
    expect(navigation.hasAttribute('data-open')).toBe(true)
    await userEvent.keyboard('{Escape}')
    expect(navigation.hasAttribute('data-open')).toBe(false)
    expect(document.activeElement).toBe(toggle)
  })

  it('opens a menu, and closes it after a choice', async () => {
    const changed = vi.fn()
    render(<Example onMenuChange={changed} />)
    expect(screen.queryByRole('button', { name: 'Log out' })).toBeNull()

    await userEvent.click(button('Account'))
    await userEvent.click(screen.getByRole('button', { name: 'Log out' }))
    expect(changed.mock.calls).toEqual([[true], [false]])
    expect(screen.queryByRole('button', { name: 'Log out' })).toBeNull()
    expect(document.activeElement).toBe(button('Account'))
  })

  it('uses the texts of the app, and those of one header', () => {
    render(
      <HnHeaderTextsProvider texts={{ menu: 'Valikko' }}>
        <Example texts={{ navigation: 'Päävalikko' }} />
      </HnHeaderTextsProvider>,
    )

    expect(button('Valikko')).toBeDefined()
    screen.getByRole('navigation', { name: 'Päävalikko' })
  })
})

describe('HnSkipLink', () => {
  it('moves focus to the content, whatever the base address is', () => {
    render(
      <>
        <HnSkipLink href="#content">Skip to the content</HnSkipLink>
        <main id="content">Content</main>
      </>,
    )
    const main = screen.getByRole('main')
    main.scrollIntoView = () => undefined

    // fireEvent returns whether nobody prevented it.
    expect(fireEvent.click(screen.getByRole('link'))).toBe(false)
    expect(document.activeElement).toBe(main)
    main.blur()
    expect(main.hasAttribute('tabindex')).toBe(false)
  })
})
