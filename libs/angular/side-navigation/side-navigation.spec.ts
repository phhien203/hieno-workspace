import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import {
  HnSideNavigation,
  HnSideNavigationGroup,
  HnSideNavigationLink,
} from './index'

@Component({
  imports: [HnSideNavigation, HnSideNavigationGroup, HnSideNavigationLink],
  template: `
    <hn-side-navigation label="In this section">
      <ul>
        <li>
          <a hnSideNavigationLink href="#all"><svg hnIconStart></svg>All</a>
        </li>
        <li>
          <hn-side-navigation-group label="Loans" [(open)]="open">
            <ul>
              <li>
                <a hnSideNavigationLink href="#renew" aria-current="page"
                  >Renew</a
                >
              </li>
            </ul>
          </hn-side-navigation-group>
        </li>
        <li>
          <a hnSideNavigationLink href="#music" external target="_blank"
            >Music</a
          >
        </li>
      </ul>
    </hn-side-navigation>
  `,
})
class Host {
  readonly open = signal(false)
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  await fixture.whenStable()
  const [toggle, group] = host.querySelectorAll('button')
  if (!toggle || !group) throw new Error('The host did not render')
  return { app: fixture.componentInstance, fixture, group, host, toggle }
}

describe('HnSideNavigation', () => {
  it('is a navigation with a name, and keeps the links of the app', async () => {
    const { host } = await setup()
    const links = host.querySelectorAll('a')

    expect(host.querySelector('nav')?.getAttribute('aria-label')).toBe(
      'In this section',
    )
    expect(links[0]?.getAttribute('href')).toBe('#all')
    expect(links[0]?.querySelector('svg')?.parentElement?.ariaHidden).toBe(
      'true',
    )
    expect(links[2]?.textContent?.trim()).toBe(
      'Music (opens in a new tab) (goes to another site)',
    )
  })

  it('has a button that opens it on a small screen', async () => {
    const { fixture, host, toggle } = await setup()
    const navigation = host.querySelector('nav') as HTMLElement
    expect(toggle.textContent?.trim()).toBe('In this section')
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(toggle.getAttribute('aria-controls')).toBe(navigation.id)
    expect(navigation.hasAttribute('data-open')).toBe(false)

    toggle.click()
    await fixture.whenStable()
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(navigation.hasAttribute('data-open')).toBe(true)

    host.querySelector('a')?.click()
    await fixture.whenStable()
    expect(navigation.hasAttribute('data-open')).toBe(false)
  })

  it('opens and closes a group', async () => {
    const { app, fixture, group, host } = await setup()
    const content = host.querySelector(
      `#${group.getAttribute('aria-controls')}`,
    )
    expect(group.textContent?.trim()).toBe('Loans')
    expect(content?.hasAttribute('hidden')).toBe(true)

    group.click()
    await fixture.whenStable()
    expect(app.open()).toBe(true)
    expect(group.getAttribute('aria-expanded')).toBe('true')
    expect(content?.hasAttribute('hidden')).toBe(false)
  })
})
