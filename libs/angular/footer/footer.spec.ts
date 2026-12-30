import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it, vi } from 'vitest'
import {
  HnFooter,
  HnFooterBackToTop,
  HnFooterBase,
  HnFooterGroup,
  HnFooterGroupHeading,
  HnFooterLink,
  HnFooterLogo,
  HnFooterNavigation,
  HnFooterTitle,
  HnFooterUtilities,
  hnProvideFooterTexts,
} from './index'

@Component({
  imports: [
    HnFooter,
    HnFooterBackToTop,
    HnFooterBase,
    HnFooterGroup,
    HnFooterGroupHeading,
    HnFooterLink,
    HnFooterLogo,
    HnFooterNavigation,
    HnFooterTitle,
    HnFooterUtilities,
  ],
  template: `
    <footer hnFooter>
      <h2 hnFooterTitle>Library</h2>
      <nav hnFooterNavigation>
        <div hnFooterGroup>
          <h3 hnFooterGroupHeading>Loans</h3>
          <ul>
            <li><a hnFooterLink href="#renew">Renew</a></li>
          </ul>
        </div>
      </nav>
      <div hnFooterUtilities>
        <a hnFooterLink href="#chat" external><svg hnIconStart></svg>Chat</a>
      </div>
      <div hnFooterBase>
        <img hnFooterLogo alt="Hieno" src="logo.svg" />
        <p>© Hieno</p>
        <button hnFooterBackToTop type="button"></button>
      </div>
    </footer>
  `,
})
class Host {}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  await fixture.whenStable()
  return { host, button: host.querySelector('button') as HTMLButtonElement }
}

it('keeps the elements of the app, with its own logo', async () => {
  const { host } = await setup()

  expect(host.querySelector('nav')?.getAttribute('aria-label')).toBe('Footer')
  expect(host.querySelector('img')?.className).toBe('hn-footer-logo')
  expect(host.querySelector('a[href="#renew"]')?.textContent?.trim()).toBe(
    'Renew',
  )
  const chat = host.querySelector('a[href="#chat"]')
  expect(chat?.textContent?.trim()).toBe('Chat (goes to another site)')
  expect(chat?.querySelector('svg')?.parentElement?.ariaHidden).toBe('true')
})

it('goes back to the top, also with the keyboard', async () => {
  const scrollTo = vi.spyOn(window, 'scrollTo').mockReturnValue(undefined)
  const { button } = await setup()
  expect(button.textContent?.trim()).toBe('Back to top')

  button.focus()
  button.click()
  expect(scrollTo).toHaveBeenCalledWith({ top: 0 })
  expect(document.activeElement).toBe(document.body)
  expect(document.body.hasAttribute('tabindex')).toBe(false)
})

it('uses the texts of the app', async () => {
  TestBed.configureTestingModule({
    providers: [hnProvideFooterTexts({ backToTop: 'Sivun alkuun' })],
  })
  const { button } = await setup()

  expect(button.textContent?.trim()).toBe('Sivun alkuun')
})
