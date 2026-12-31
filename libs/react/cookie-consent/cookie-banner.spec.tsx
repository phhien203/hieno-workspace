import { act, render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { StrictMode } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  HnCookieBanner,
  type HnCookieConsent,
  HnCookieConsentProvider,
  type HnCookieConsentTexts,
  HnCookieConsentTextsProvider,
  type HnCookieGroup,
  HnCookieSettings,
  useHnCookieConsent,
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

function setup(isSettingsPage = false, texts?: Partial<HnCookieConsentTexts>) {
  const consent: { current?: HnCookieConsent } = {}
  function Opener() {
    const value = useHnCookieConsent()
    return (
      <button
        ref={() => void (consent.current = value)}
        onClick={value.openBanner}
      >
        Cookies
      </button>
    )
  }
  const app = (hasSettings: boolean) => (
    <StrictMode>
      <HnCookieConsentProvider site="Library" groups={GROUPS}>
        <HnCookieBanner texts={texts}>
          <a href="#privacy">Privacy</a>
        </HnCookieBanner>
        <Opener />
        {hasSettings && <HnCookieSettings className="mine" />}
      </HnCookieConsentProvider>
    </StrictMode>
  )
  const { rerender } = render(app(isSettingsPage))
  return {
    consent: () => consent.current as HnCookieConsent,
    showSettings: (isShown: boolean) => rerender(app(isShown)),
  }
}

const NAME = 'Library uses cookies'
const banner = () => screen.queryByRole('region', { name: NAME })
const button = (name: string) => screen.queryByRole('button', { name })
const press = (name: string) =>
  userEvent.click(screen.getByRole('button', { name }))
const checkbox = (name: string) =>
  screen.getByRole<HTMLInputElement>('checkbox', { name })
const status = () => document.querySelector('.hn-visually-hidden')

beforeEach(() => {
  document.cookie = 'hn-cookie-consent=; max-age=0; path=/'
})

describe('HnCookieBanner', () => {
  it('asks in a named region, and does not take focus', () => {
    setup()
    expect(banner()?.textContent).toContain('Counter Ltd')
    expect(banner()?.querySelector('a')).not.toBeNull()
    expect(document.activeElement).toBe(document.body)
  })

  it('offers both choices in the same way', () => {
    setup()
    const accept = button('Accept all cookies')
    const reject = button('Accept only necessary cookies')
    expect(accept?.parentElement).toBe(reject?.parentElement)
    expect(accept?.className).toBe(reject?.className)
    expect(accept?.dataset).toEqual(reject?.dataset)
  })

  it.each([
    ['Accept all cookies', ['statistics', 'chat']],
    ['Accept only necessary cookies', []],
  ])('closes after "%s", and says that it saved it', async (name, accepted) => {
    const { consent } = setup()
    await press(name)
    expect(banner()).toBeNull()
    expect(consent().accepted).toEqual(accepted)
    expect(consent().record?.source).toBe('banner')
    expect(status()?.textContent).toBe('Your choices are saved')
    // Nothing opened the banner, and its button is gone.
    expect(document.activeElement).toBe(status())
  })

  it('lets people choose groups, all off at first', async () => {
    const { consent } = setup()
    expect(button('Choose cookies')?.getAttribute('aria-expanded')).toBe(
      'false',
    )
    expect(button('Accept selected cookies')).toBeNull()

    await press('Choose cookies')
    expect(checkbox('Statistics').checked).toBe(false)
    expect(checkbox('Chat').checked).toBe(false)
    expect(button('Accept only necessary cookies')).toBeTruthy()

    await userEvent.click(checkbox('Statistics'))
    await press('Accept selected cookies')
    expect(consent().accepted).toEqual(['statistics'])
  })

  it('shows every item, also its own cookie', async () => {
    setup()
    await press('Choose cookies')
    const rows = [...(banner()?.querySelectorAll('tbody tr') ?? [])].map(
      (row) => [...row.children].map((cell) => cell.textContent).join(' | '),
    )
    expect(rows).toEqual([
      'hn-cookie-consent | Cookie | Remembers your choices about cookies | Library | 180 days',
      '_stat | Cookie | Visits | Counter Ltd | 1 year',
    ])
  })

  it('opens again from the page, with the choices of people, and gives focus back', async () => {
    const { consent } = setup()
    await press('Accept all cookies')
    await press('Cookies')
    expect(document.activeElement).toBe(
      screen.getByRole('heading', { name: NAME }),
    )

    await press('Choose cookies')
    expect(checkbox('Statistics').checked).toBe(true)
    await press('Accept only necessary cookies')
    expect(document.activeElement).toBe(button('Cookies'))
    expect(consent().accepted).toEqual([])
  })

  it('stays away on the settings page, and after a choice', () => {
    const { consent, showSettings } = setup(true)
    expect(banner()).toBeNull()
    showSettings(false)
    expect(banner()).not.toBeNull()
    act(() => consent().acceptAll())
    expect(banner()).toBeNull()
  })

  it('uses the texts of the app', () => {
    setup(false, { acceptAll: 'Hyväksy kaikki' })
    expect(button('Hyväksy kaikki')).toBeTruthy()
    render(
      <HnCookieConsentTextsProvider texts={{ choose: 'Valitse' }}>
        <HnCookieConsentProvider site="Library" groups={GROUPS}>
          <HnCookieBanner />
        </HnCookieConsentProvider>
      </HnCookieConsentTextsProvider>,
    )
    expect(button('Valitse')).toBeTruthy()
  })
})

describe('HnCookieSettings', () => {
  const settings = () => document.querySelector('.mine') as HTMLElement

  it('shows and changes the choices of people', async () => {
    const { consent } = setup(true)
    expect(checkbox('Statistics').checked).toBe(false)
    expect(settings().textContent).toContain('You have not chosen yet')

    await userEvent.click(checkbox('Chat'))
    await press('Accept selected cookies')
    expect(consent().accepted).toEqual(['chat'])
    expect(consent().record?.source).toBe('settings')
    expect(within(settings()).getByText('Your choices are saved')).toBeTruthy()
    expect(settings().textContent).not.toContain('You have not chosen yet')

    await press('Accept only necessary cookies')
    expect(checkbox('Chat').checked).toBe(false)
  })

  it('takes focus instead of the banner, which does not open later', () => {
    const { consent, showSettings } = setup(true)
    act(() => consent().rejectOptional())
    act(() => consent().openBanner())
    expect(document.activeElement).toBe(checkbox('Statistics'))
    showSettings(false)
    expect(banner()).toBeNull()
  })

  it('keeps choices that are not saved when people come back to the page', async () => {
    const { consent } = setup(true)
    act(() => consent().rejectOptional())
    await userEvent.click(checkbox('Statistics'))
    act(() => void document.dispatchEvent(new Event('visibilitychange')))
    expect(checkbox('Statistics').checked).toBe(true)

    // The accepted groups are the same as before, but the checkboxes are not.
    await press('Accept only necessary cookies')
    expect(checkbox('Statistics').checked).toBe(false)
  })
})
