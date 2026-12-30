import { Component, inject, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  HnCookieBanner,
  HnCookieConsent,
  type HnCookieConsentConfig,
  type HnCookieGroup,
  HnCookieSettings,
  hnProvideCookieConsent,
  hnProvideCookieConsentTexts,
} from './index'

const GROUPS: HnCookieGroup[] = [
  {
    id: 'necessary',
    label: 'Necessary',
    description: 'The site needs them.',
    required: true,
    items: [],
  },
  {
    id: 'statistics',
    label: 'Statistics',
    description: 'We count visits.',
    items: [
      {
        name: '_stat',
        storage: 'cookie',
        purpose: 'Visits',
        provider: 'Counter Ltd',
        duration: '1 year',
      },
    ],
  },
  { id: 'chat', label: 'Chat', description: 'Your chat.', items: [] },
]

@Component({
  imports: [HnCookieBanner, HnCookieSettings],
  template: `
    <hn-cookie-banner><a href="#privacy">Privacy</a></hn-cookie-banner>
    <button id="open" (click)="consent.openBanner()">Cookies</button>
    @if (isSettingsPage()) {
      <hn-cookie-settings />
    }
  `,
})
class Host {
  protected readonly consent = inject(HnCookieConsent)
  readonly isSettingsPage = signal(false)
}

async function setup(
  config: Partial<HnCookieConsentConfig> = {},
  isSettingsPage = false,
) {
  TestBed.configureTestingModule({
    providers: [
      hnProvideCookieConsent({ site: 'Library', groups: GROUPS, ...config }),
    ],
  })
  const fixture = TestBed.createComponent(Host)
  fixture.componentInstance.isSettingsPage.set(isSettingsPage)
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  await fixture.whenStable()
  const button = (name: string) =>
    [...host.querySelectorAll('button')].find(
      (button) => button.textContent?.trim() === name,
    ) as HTMLButtonElement
  return {
    banner: () => host.querySelector<HTMLElement>('.hn-cookie-banner-panel'),
    button,
    checkbox: (name: string) => {
      const label = [...host.querySelectorAll('label')].find(
        (label) => label.textContent?.trim() === name,
      )
      return host.querySelector(`[id="${label?.htmlFor}"]`) as HTMLInputElement
    },
    consent: TestBed.inject(HnCookieConsent),
    fixture,
    host,
    press: async (name: string) => {
      button(name).click()
      await fixture.whenStable()
    },
  }
}

beforeEach(() => {
  document.cookie = 'hn-cookie-consent=; max-age=0; path=/'
})

describe('HnCookieBanner', () => {
  it('asks in a named region, and does not take focus', async () => {
    const { banner, host } = await setup()
    const heading = banner()?.querySelector('h2')

    expect(banner()?.getAttribute('role')).toBe('region')
    expect(banner()?.getAttribute('aria-labelledby')).toBe(heading?.id)
    expect(heading?.textContent?.trim()).toBe('Library uses cookies')
    expect(banner()?.textContent).toContain('Counter Ltd')
    expect(banner()?.querySelector('a')).not.toBeNull()
    expect(host.contains(document.activeElement)).toBe(false)
  })

  it('offers both choices in the same way', async () => {
    const { button } = await setup()
    const accept = button('Accept all cookies')
    const reject = button('Accept only necessary cookies')

    expect(accept.parentElement).toBe(reject.parentElement)
    expect(accept.dataset['variant']).toBe(reject.dataset['variant'])
    expect(accept.dataset['size']).toBe(reject.dataset['size'])
  })

  it.each([
    ['Accept all cookies', ['statistics', 'chat']],
    ['Accept only necessary cookies', []],
  ])('closes after "%s", and says that it saved it', async (name, accepted) => {
    const { banner, consent, host, press } = await setup()
    await press(name)

    expect(banner()).toBeNull()
    expect(consent.accepted()).toEqual(accepted)
    expect(consent.record()?.source).toBe('banner')
    expect(host.querySelector('[role=status]')?.textContent?.trim()).toBe(
      'Your choices are saved',
    )
  })

  it('lets people choose groups, all off at first', async () => {
    const { button, checkbox, consent, fixture, press } = await setup()
    expect(button('Choose cookies').getAttribute('aria-expanded')).toBe('false')
    expect(button('Accept selected cookies')).toBeUndefined()

    await press('Choose cookies')
    expect(checkbox('Statistics').checked).toBe(false)
    expect(checkbox('Chat').checked).toBe(false)
    expect(button('Accept only necessary cookies')).toBeDefined()

    checkbox('Statistics').click()
    await fixture.whenStable()
    await press('Accept selected cookies')
    expect(consent.accepted()).toEqual(['statistics'])
  })

  it('shows every item, also its own cookie', async () => {
    const { banner, press } = await setup()
    await press('Choose cookies')
    const rows = [...(banner()?.querySelectorAll('tbody tr') ?? [])].map(
      (row) =>
        [...row.children].map((cell) => cell.textContent?.trim()).join(' | '),
    )

    expect(rows).toEqual([
      'hn-cookie-consent | Cookie | Remembers your choices about cookies | Library | 180 days',
      '_stat | Cookie | Visits | Counter Ltd | 1 year',
    ])
  })

  it('opens again from the page, with the choices of people, and gives focus back', async () => {
    const { banner, checkbox, consent, host, press } = await setup()
    await press('Accept all cookies')
    const opener = host.querySelector('#open') as HTMLButtonElement
    opener.focus()
    await press('Cookies')
    expect(document.activeElement).toBe(banner()?.querySelector('h2'))

    await press('Choose cookies')
    expect(checkbox('Statistics').checked).toBe(true)
    await press('Accept only necessary cookies')
    expect(document.activeElement).toBe(opener)
    expect(consent.accepted()).toEqual([])
  })

  it('keeps focus in the page when nothing opened it', async () => {
    const { button, fixture, host } = await setup()
    button('Accept all cookies').focus()
    button('Accept all cookies').click()
    await fixture.whenStable()

    expect(document.activeElement).toBe(host.querySelector('[role=status]'))
  })

  it('stays away when people chose before, and on the settings page', async () => {
    const { banner, consent, fixture } = await setup()
    fixture.componentInstance.isSettingsPage.set(true)
    await fixture.whenStable()
    expect(banner()).toBeNull()

    fixture.componentInstance.isSettingsPage.set(false)
    await fixture.whenStable()
    expect(banner()).not.toBeNull()

    consent.acceptAll()
    await fixture.whenStable()
    expect(banner()).toBeNull()
  })

  it('uses the texts of the app', async () => {
    TestBed.configureTestingModule({
      providers: [hnProvideCookieConsentTexts({ acceptAll: 'Hyväksy kaikki' })],
    })
    const { button } = await setup()

    expect(button('Hyväksy kaikki')).toBeDefined()
  })
})

describe('HnCookieSettings', () => {
  it('shows and changes the choices of people', async () => {
    const { button, checkbox, consent, fixture, host, press } = await setup(
      {},
      true,
    )
    expect(checkbox('Statistics').checked).toBe(false)
    expect(host.textContent).toContain('You have not chosen yet')

    checkbox('Chat').click()
    await fixture.whenStable()
    await press('Accept selected cookies')
    expect(consent.accepted()).toEqual(['chat'])
    expect(consent.record()?.source).toBe('settings')
    expect(host.querySelector('.hn-notification')?.textContent).toContain(
      'Your choices are saved',
    )
    expect(host.textContent).not.toContain('You have not chosen yet')

    await press('Accept only necessary cookies')
    expect(checkbox('Chat').checked).toBe(false)
    expect(button('Accept all cookies')).toBeDefined()
  })

  it('takes focus instead of the banner, which does not open later', async () => {
    const { banner, checkbox, consent, fixture } = await setup({}, true)
    consent.rejectOptional()
    consent.openBanner()
    expect(document.activeElement).toBe(checkbox('Statistics'))

    fixture.componentInstance.isSettingsPage.set(false)
    await fixture.whenStable()
    expect(banner()).toBeNull()
  })

  it('keeps choices that are not saved when people come back to the page', async () => {
    const { button, checkbox, consent, fixture } = await setup({}, true)
    consent.rejectOptional()
    await fixture.whenStable()
    checkbox('Statistics').click()
    await fixture.whenStable()
    document.dispatchEvent(new Event('visibilitychange'))
    await fixture.whenStable()
    expect(checkbox('Statistics').checked).toBe(true)

    // The accepted groups are the same as before, but the checkboxes are not.
    button('Accept only necessary cookies').click()
    await fixture.whenStable()
    expect(checkbox('Statistics').checked).toBe(false)
  })
})
