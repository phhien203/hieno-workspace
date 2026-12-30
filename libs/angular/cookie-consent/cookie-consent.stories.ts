import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnLink } from '@hieno/angular/link'
import type { Provider } from '@angular/core'
import { type HnCookieGroup, hnProvideCookieConsent } from './cookie-consent'
import { hnProvideCookieConsentTexts } from './cookie-consent-texts'
import { HnCookieBanner, HnCookieSettings } from './cookie-banner'

const GROUPS: HnCookieGroup[] = [
  {
    id: 'necessary',
    label: 'Necessary',
    description: 'The site does not work without them.',
    required: true,
    items: [
      {
        name: 'session',
        storage: 'cookie',
        purpose: 'Keeps you logged in',
        provider: 'Hieno Library',
        duration: 'Until you close the browser',
      },
    ],
  },
  {
    id: 'statistics',
    label: 'Statistics',
    description: 'We count visits to make the site better.',
    items: [
      {
        name: '_count_*',
        storage: 'cookie',
        purpose: 'Counts visits',
        provider: 'Counter Ltd',
        duration: '1 year',
      },
      {
        name: 'visits',
        storage: 'localStorage',
        purpose: 'Knows a second visit',
        provider: 'Counter Ltd',
        duration: 'Until you delete it',
      },
    ],
  },
  {
    id: 'videos',
    label: 'Videos',
    description: 'You can watch videos of another service on this site.',
    items: [
      {
        name: 'player',
        storage: 'cookie',
        purpose: 'Remembers your place in a video',
        provider: 'Video Ltd',
        duration: '30 days',
      },
    ],
  },
]

const COOKIE = 'hn-cookie-consent'
const forget = () => {
  document.cookie = COOKIE + '=; max-age=0; path=/'
}

/** The choices as they are after an earlier visit. */
const provide = (texts: Provider = []) =>
  applicationConfig({
    providers: [
      hnProvideCookieConsent({
        site: 'Hieno Library',
        groups: GROUPS,
        monitor: false,
      }),
      texts,
    ],
  })

const meta: Meta<HnCookieBanner> = {
  title: 'Components/Cookie Consent',
  component: HnCookieBanner,
  subcomponents: { HnCookieSettings },
  // cookie-consent.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({ imports: [HnCookieBanner, HnCookieSettings, HnLink] }),
    provide(),
  ],
  parameters: {
    controls: { disable: true },
    layout: 'fullscreen',
    // The banner would cover the documentation page.
    docs: { story: { inline: false, height: '480px' } },
  },
  beforeEach: () => {
    forget()
    return forget
  },
}

export default meta

type Story = StoryObj<HnCookieBanner>

export const Default: Story = {
  render: () => ({
    template: `<hn-cookie-banner>
  <p><a hnLink href="#privacy">Read more about your privacy</a></p>
</hn-cookie-banner>
<main style="font-family: var(--hn-body-font-family); padding: 1rem">
  <h1>Hieno Library</h1>
  <p>People can use the page before they choose.</p>
</main>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const banner = await canvas.findByRole('region', {
      name: 'Hieno Library uses cookies',
    })
    await expect(banner).toBeVisible()
    await userEvent.tab()
    await userEvent.tab()
    const toggle = within(banner).getByRole('button', {
      name: 'Choose cookies',
    })
    await expect(toggle).toHaveFocus()
    await expect(toggle).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')

    const statistics = await within(banner).findByRole('checkbox', {
      name: 'Statistics',
    })
    await expect(statistics).not.toBeChecked()
    await userEvent.click(statistics)
    await userEvent.click(
      within(banner).getByRole('button', { name: 'Accept selected cookies' }),
    )
    await waitFor(() => expect(canvas.queryByRole('region')).toBeNull())
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Your choices are saved',
    )
    await expect(document.cookie).toContain(COOKIE)
  },
}

/** Both choices look the same. */
export const Open: Story = {
  render: () => ({
    template: `<hn-cookie-banner>
  <p><a hnLink href="#privacy">Read more about your privacy</a></p>
</hn-cookie-banner>
<main style="font-family: var(--hn-body-font-family); padding: 1rem">
  <h1>Hieno Library</h1>
  <p>People can use the page before they choose.</p>
</main>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(await within(canvasElement).findByRole('region')).toBeVisible()
  },
}

export const Groups: Story = {
  render: () => ({
    template: `<hn-cookie-banner>
  <p><a hnLink href="#privacy">Read more about your privacy</a></p>
</hn-cookie-banner>
<main style="font-family: var(--hn-body-font-family); padding: 1rem">
  <h1>Hieno Library</h1>
  <p>People can use the page before they choose.</p>
</main>`,
  }),
  play: async ({ canvasElement }) => {
    await userEvent.click(
      await within(canvasElement).findByRole('button', {
        name: 'Choose cookies',
      }),
    )
    await expect(
      await within(canvasElement).findByRole('checkbox', { name: 'Videos' }),
    ).toBeVisible()
  },
}

/** On a page of its own. The banner stays away there. */
export const Settings: Story = {
  render: () => ({
    template: `<main style="padding: 1rem">
  <h1>Cookies</h1>
  <hn-cookie-settings />
</main>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      await canvas.findByText(/You have not chosen yet/),
    ).toBeVisible()
    const items = canvas.getByRole('button', {
      name: 'Statistics: list of cookies (2)',
    })
    await userEvent.click(items)
    await expect(
      await canvas.findByRole('table', { name: 'Statistics' }),
    ).toBeVisible()
    items.blur()
  },
}

export const Focus: Story = {
  parameters: { pseudo: { focusVisible: true } },
  render: () => ({
    template: `<hn-cookie-banner>
  <p><a hnLink href="#privacy">Read more about your privacy</a></p>
</hn-cookie-banner>
<main style="font-family: var(--hn-body-font-family); padding: 1rem">
  <h1>Hieno Library</h1>
  <p>People can use the page before they choose.</p>
</main>`,
  }),
}

export const RightToLeft: Story = {
  decorators: [
    provide(
      hnProvideCookieConsentTexts({
        heading: () => 'ملفات تعريف الارتباط',
        introduction: () => 'نستخدم ملفات تعريف الارتباط حتى يعمل الموقع.',
        choose: 'اختر',
        acceptAll: 'قبول الكل',
        rejectOptional: 'الضرورية فقط',
      }),
    ),
  ],
  render: () => ({
    template: `<div dir="rtl" lang="ar">
<hn-cookie-banner />
</div>`,
  }),
}
