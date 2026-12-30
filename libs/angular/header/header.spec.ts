import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import {
  HnHeader,
  HnHeaderAction,
  HnHeaderLanguage,
  HnHeaderLanguages,
  HnHeaderLink,
  HnHeaderLogo,
  HnHeaderMenu,
  HnHeaderMenuItem,
  HnHeaderNavigation,
  HnHeaderSubmenu,
  HnSkipLink,
  hnProvideHeaderTexts,
} from './index'

@Component({
  imports: [
    HnHeader,
    HnHeaderAction,
    HnHeaderLanguage,
    HnHeaderLanguages,
    HnHeaderLink,
    HnHeaderLogo,
    HnHeaderMenu,
    HnHeaderMenuItem,
    HnHeaderNavigation,
    HnHeaderSubmenu,
    HnSkipLink,
  ],
  template: `
    <a hnSkipLink href="#content">Skip to the content</a>
    <header hnHeader>
      <a hnHeaderLogo href="/"><img alt="" src="logo.svg" />Library</a>
      <button hnHeaderAction type="button">
        <svg hnIconStart></svg>Basket
      </button>
      <hn-header-menu label="Account" [(open)]="isMenuOpen">
        <ul>
          <li><button hnHeaderMenuItem type="button">Log out</button></li>
        </ul>
      </hn-header-menu>
      <ul hnHeaderLanguages aria-label="Language">
        <li>
          <button hnHeaderLanguage type="button" lang="fi">Suomi</button>
        </li>
      </ul>
      @if (hasNavigation()) {
        <nav hnHeaderNavigation>
          <ul>
            <li><a hnHeaderLink href="#loans" aria-current="page">Loans</a></li>
            <li>
              <hn-header-submenu label="Services">
                <ul>
                  <li><a hnHeaderLink href="#rooms" external>Rooms</a></li>
                </ul>
              </hn-header-submenu>
            </li>
          </ul>
        </nav>
      }
    </header>
    <main id="content">Content</main>
  `,
})
class Host {
  readonly hasNavigation = signal(true)
  readonly isMenuOpen = signal(false)
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  await fixture.whenStable()
  const button = (name: string) =>
    [...host.querySelectorAll('button')].find(
      (button) => button.textContent?.trim() === name,
    ) as HTMLButtonElement
  const panel = (name: string) =>
    host.querySelector(
      `#${button(name).getAttribute('aria-controls')}`,
    ) as HTMLElement
  return { app: fixture.componentInstance, button, fixture, host, panel }
}

describe('HnHeader', () => {
  it('has the logo of the app, its actions and its navigation', async () => {
    const { button, host } = await setup()

    expect(host.querySelector('.hn-header-bar > a > img')).not.toBeNull()
    expect(
      button('Basket').querySelector('svg')?.parentElement?.ariaHidden,
    ).toBe('true')
    expect(host.querySelector('nav')?.getAttribute('aria-label')).toBe('Main')
    expect(host.querySelector('a[href="#rooms"]')?.textContent?.trim()).toBe(
      'Rooms (goes to another site)',
    )
    expect(host.querySelector('.hn-header-languages')?.role).toBe('list')
  })

  it('opens the navigation on a small screen', async () => {
    const { button, fixture, host, panel } = await setup()
    const toggle = button('Menu')
    expect(panel('Menu')).toBe(host.querySelector('nav'))
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(panel('Menu').hasAttribute('data-open')).toBe(false)
    // The window of jsdom is wide, where the button is hidden.
    toggle.style.display = 'flex'

    toggle.click()
    await fixture.whenStable()
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(panel('Menu').hasAttribute('data-open')).toBe(true)

    host.querySelector<HTMLElement>('a[href="#loans"]')?.focus()
    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    )
    await fixture.whenStable()
    expect(panel('Menu').hasAttribute('data-open')).toBe(false)
    expect(document.activeElement).toBe(toggle)
  })

  it('has no menu button without a navigation', async () => {
    const { app, button, fixture } = await setup()
    app.hasNavigation.set(false)
    await fixture.whenStable()

    expect(button('Menu')).toBeUndefined()
  })

  it('opens a menu, and closes it after a choice', async () => {
    const { app, button, fixture, panel } = await setup()
    expect(panel('Account').hidden).toBe(true)

    button('Account').click()
    await fixture.whenStable()
    expect(app.isMenuOpen()).toBe(true)
    expect(panel('Account').hidden).toBe(false)

    button('Log out').focus()
    button('Log out').click()
    await fixture.whenStable()
    expect(app.isMenuOpen()).toBe(false)
    expect(document.activeElement).toBe(button('Account'))
  })

  it('opens a part of the navigation', async () => {
    const { button, fixture, panel } = await setup()
    expect(panel('Services').hidden).toBe(true)

    button('Services').click()
    await fixture.whenStable()
    expect(button('Services').getAttribute('aria-expanded')).toBe('true')
    expect(panel('Services').hidden).toBe(false)
  })

  it('uses the texts of the app', async () => {
    TestBed.configureTestingModule({
      providers: [hnProvideHeaderTexts({ menu: 'Valikko' })],
    })
    const { button } = await setup()

    expect(button('Valikko')).toBeDefined()
  })
})

describe('HnSkipLink', () => {
  it('moves focus to the content, whatever the base address is', async () => {
    const { host } = await setup()
    const main = host.querySelector('main') as HTMLElement
    main.scrollIntoView = () => undefined
    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    host.querySelector('a')?.dispatchEvent(event)

    expect(event.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(main)

    main.blur()
    expect(main.hasAttribute('tabindex')).toBe(false)
  })
})
