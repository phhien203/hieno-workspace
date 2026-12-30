import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import {
  HnNavigationMenu,
  HnNavigationMenuLink,
  HnNavigationMenuPanel,
  HnNavigationMenuText,
} from './index'

@Component({
  imports: [
    HnNavigationMenu,
    HnNavigationMenuLink,
    HnNavigationMenuPanel,
    HnNavigationMenuText,
  ],
  template: `
    <nav hnNavigationMenu aria-label="Library">
      <ul>
        <li><a hnNavigationMenuLink href="#top">Start</a></li>
        <li>
          <hn-navigation-menu-panel label="Services">
            <ul>
              <li>
                <a hnNavigationMenuLink href="#top"
                  >Rooms <span hnNavigationMenuText>For groups</span></a
                >
              </li>
            </ul>
          </hn-navigation-menu-panel>
        </li>
      </ul>
    </nav>
  `,
})
class Host {}

it('shows and hides a panel with its button', async () => {
  const fixture = TestBed.createComponent(Host)
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  await fixture.whenStable()
  const button = host.querySelector('button') as HTMLButtonElement
  const panel = document.getElementById(
    button.getAttribute('aria-controls') ?? '',
  ) as HTMLElement
  expect(button.textContent?.trim()).toBe('Services')
  expect(button.getAttribute('aria-expanded')).toBe('false')
  expect(panel.hidden).toBe(true)

  button.click()
  await fixture.whenStable()
  expect(button.getAttribute('aria-expanded')).toBe('true')
  expect(panel.hidden).toBe(false)

  panel.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  )
  await fixture.whenStable()
  expect(panel.hidden).toBe(true)
  expect(document.activeElement).toBe(button)

  button.click()
  await fixture.whenStable()
  panel.querySelector('a')?.click()
  await fixture.whenStable()
  expect(panel.hidden).toBe(true)
})
