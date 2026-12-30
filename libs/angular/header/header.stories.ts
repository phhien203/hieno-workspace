import { NgIcon, provideIcons } from '@ng-icons/core'
import { lucideSearch, lucideUser } from '@ng-icons/lucide'
import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnField, HnLabel } from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'
import { HnSearchInput } from '@hieno/angular/search-input'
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
  HnHeaderUniversalBar,
} from './header'
import { HnSkipLink } from './skip-link'

const meta: Meta<HnHeader> = {
  title: 'Components/Header',
  component: HnHeader,
  subcomponents: {
    HnSkipLink,
    HnHeaderAction,
    HnHeaderLanguage,
    HnHeaderLanguages,
    HnHeaderLink,
    HnHeaderLogo,
    HnHeaderMenu,
    HnHeaderMenuItem,
    HnHeaderNavigation,
    HnHeaderSubmenu,
    HnHeaderUniversalBar,
  },
  // header.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        HnSkipLink,
        HnField,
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
        HnHeaderUniversalBar,
        HnInput,
        HnLabel,
        HnSearchInput,
        NgIcon,
      ],
      providers: [provideIcons({ lucideSearch, lucideUser })],
    }),
  ],
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
}

export default meta

type Story = StoryObj<HnHeader>

export const Default: Story = {
  render: () => ({
    template: `<header hnHeader>
  <a hnHeaderLogo href="#home">
    <svg viewBox="0 0 96 56" aria-hidden="true"><path fill="currentColor" d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z" /></svg>
    Hieno Library
  </a>
  <hn-header-menu label="Search" wide>
    <ng-icon hnIconStart name="lucideSearch" />
    <form role="search">
      <hn-field style="max-inline-size: 30rem">
        <label hnLabel>Search</label>
        <hn-search-input><input hnInput type="search" /></hn-search-input>
      </hn-field>
    </form>
  </hn-header-menu>
  <hn-header-menu label="Account">
    <ng-icon hnIconStart name="lucideUser" />
    <ul>
      <li><a hnHeaderMenuItem href="#settings" aria-current="page">Settings</a></li>
      <li><button hnHeaderMenuItem type="button">Log out</button></li>
    </ul>
  </hn-header-menu>
  <ul hnHeaderLanguages aria-label="Language">
    <li><a hnHeaderLanguage href="#fi" lang="fi" hreflang="fi">Suomi</a></li>
    <li><a hnHeaderLanguage href="#en" lang="en" hreflang="en" aria-current="true">English</a></li>
  </ul>
  <nav hnHeaderNavigation>
    <ul>
      <li><a hnHeaderLink href="#loans" aria-current="page">Loans</a></li>
      <li>
        <hn-header-submenu label="Services">
          <ul>
            <li><a hnHeaderLink href="#rooms">Rooms</a></li>
            <li>
              <hn-header-submenu label="Courses">
                <ul>
                  <li><a hnHeaderLink href="#music">Music</a></li>
                </ul>
              </hn-header-submenu>
            </li>
          </ul>
        </hn-header-submenu>
      </li>
      <li><a hnHeaderLink href="https://example.com" external>City of Oulu</a></li>
    </ul>
  </nav>
</header>
<div style="block-size: 20rem"></div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('banner')).toBeVisible()
    await userEvent.tab()
    const logo = canvas.getByRole('link', { name: 'Hieno Library' })
    await expect(logo).toHaveFocus()
    await expect(logo).toHaveStyle({ outlineStyle: 'solid' })

    const account = canvas.getByRole('button', { name: 'Account' })
    await userEvent.tab()
    await userEvent.tab()
    await expect(account).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(
      await canvas.findByRole('link', { name: 'Settings' }),
    ).toBeVisible()
    await userEvent.tab()
    await userEvent.keyboard('{Escape}')
    await waitFor(() =>
      expect(canvas.queryByRole('link', { name: 'Settings' })).toBeNull(),
    )
    await expect(account).toHaveFocus()
    await userEvent.keyboard(' ')
    await expect(
      await canvas.findByRole('link', { name: 'Settings' }),
    ).toBeVisible()
    await userEvent.keyboard('{Escape}')
  },
}

export const OpenMenu: Story = {
  render: () => ({
    template: `<header hnHeader>
  <a hnHeaderLogo href="#home">
    <svg viewBox="0 0 96 56" aria-hidden="true"><path fill="currentColor" d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z" /></svg>
    Hieno Library
  </a>
  <hn-header-menu label="Search" wide>
    <ng-icon hnIconStart name="lucideSearch" />
    <form role="search">
      <hn-field style="max-inline-size: 30rem">
        <label hnLabel>Search</label>
        <hn-search-input><input hnInput type="search" /></hn-search-input>
      </hn-field>
    </form>
  </hn-header-menu>
  <hn-header-menu label="Account" [open]="true">
    <ng-icon hnIconStart name="lucideUser" />
    <ul>
      <li><a hnHeaderMenuItem href="#settings" aria-current="page">Settings</a></li>
      <li><button hnHeaderMenuItem type="button">Log out</button></li>
    </ul>
  </hn-header-menu>
  <ul hnHeaderLanguages aria-label="Language">
    <li><a hnHeaderLanguage href="#fi" lang="fi" hreflang="fi">Suomi</a></li>
    <li><a hnHeaderLanguage href="#en" lang="en" hreflang="en" aria-current="true">English</a></li>
  </ul>
  <nav hnHeaderNavigation>
    <ul>
      <li><a hnHeaderLink href="#loans" aria-current="page">Loans</a></li>
      <li>
        <hn-header-submenu label="Services">
          <ul>
            <li><a hnHeaderLink href="#rooms">Rooms</a></li>
            <li>
              <hn-header-submenu label="Courses">
                <ul>
                  <li><a hnHeaderLink href="#music">Music</a></li>
                </ul>
              </hn-header-submenu>
            </li>
          </ul>
        </hn-header-submenu>
      </li>
      <li><a hnHeaderLink href="https://example.com" external>City of Oulu</a></li>
    </ul>
  </nav>
</header>
<div style="block-size: 14rem"></div>`,
  }),
}

/** With `wide`, the panel is as wide as the header. */
export const Search: Story = {
  render: () => ({
    template: `<header hnHeader>
  <a hnHeaderLogo href="#home">
    <svg viewBox="0 0 96 56" aria-hidden="true"><path fill="currentColor" d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z" /></svg>
    Hieno Library
  </a>
  <hn-header-menu label="Search" wide [open]="true">
    <ng-icon hnIconStart name="lucideSearch" />
    <form role="search">
      <hn-field style="max-inline-size: 30rem">
        <label hnLabel>Search</label>
        <hn-search-input><input hnInput type="search" /></hn-search-input>
      </hn-field>
    </form>
  </hn-header-menu>
  <hn-header-menu label="Account">
    <ng-icon hnIconStart name="lucideUser" />
    <ul>
      <li><a hnHeaderMenuItem href="#settings" aria-current="page">Settings</a></li>
      <li><button hnHeaderMenuItem type="button">Log out</button></li>
    </ul>
  </hn-header-menu>
  <ul hnHeaderLanguages aria-label="Language">
    <li><a hnHeaderLanguage href="#fi" lang="fi" hreflang="fi">Suomi</a></li>
    <li><a hnHeaderLanguage href="#en" lang="en" hreflang="en" aria-current="true">English</a></li>
  </ul>
  <nav hnHeaderNavigation>
    <ul>
      <li><a hnHeaderLink href="#loans" aria-current="page">Loans</a></li>
      <li>
        <hn-header-submenu label="Services">
          <ul>
            <li><a hnHeaderLink href="#rooms">Rooms</a></li>
            <li>
              <hn-header-submenu label="Courses">
                <ul>
                  <li><a hnHeaderLink href="#music">Music</a></li>
                </ul>
              </hn-header-submenu>
            </li>
          </ul>
        </hn-header-submenu>
      </li>
      <li><a hnHeaderLink href="https://example.com" external>City of Oulu</a></li>
    </ul>
  </nav>
</header>
<div style="block-size: 14rem"></div>`,
  }),
}

export const Submenu: Story = {
  render: () => ({
    template: `<header hnHeader>
  <a hnHeaderLogo href="#home">
    <svg viewBox="0 0 96 56" aria-hidden="true"><path fill="currentColor" d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z" /></svg>
    Hieno Library
  </a>
  <hn-header-menu label="Search" wide>
    <ng-icon hnIconStart name="lucideSearch" />
    <form role="search">
      <hn-field style="max-inline-size: 30rem">
        <label hnLabel>Search</label>
        <hn-search-input><input hnInput type="search" /></hn-search-input>
      </hn-field>
    </form>
  </hn-header-menu>
  <hn-header-menu label="Account">
    <ng-icon hnIconStart name="lucideUser" />
    <ul>
      <li><a hnHeaderMenuItem href="#settings" aria-current="page">Settings</a></li>
      <li><button hnHeaderMenuItem type="button">Log out</button></li>
    </ul>
  </hn-header-menu>
  <ul hnHeaderLanguages aria-label="Language">
    <li><a hnHeaderLanguage href="#fi" lang="fi" hreflang="fi">Suomi</a></li>
    <li><a hnHeaderLanguage href="#en" lang="en" hreflang="en" aria-current="true">English</a></li>
  </ul>
  <nav hnHeaderNavigation>
    <ul>
      <li><a hnHeaderLink href="#loans" aria-current="page">Loans</a></li>
      <li>
        <hn-header-submenu [open]="true" label="Services">
          <ul>
            <li><a hnHeaderLink href="#rooms">Rooms</a></li>
            <li>
              <hn-header-submenu [open]="true" label="Courses">
                <ul>
                  <li><a hnHeaderLink href="#music">Music</a></li>
                </ul>
              </hn-header-submenu>
            </li>
          </ul>
        </hn-header-submenu>
      </li>
      <li><a hnHeaderLink href="https://example.com" external>City of Oulu</a></li>
    </ul>
  </nav>
</header>
<div style="block-size: 14rem"></div>`,
  }),
}

/** Links to other sites of the same organisation. */
export const UniversalBar: Story = {
  render: () => ({
    template: `<header hnHeader>
  <div hnHeaderUniversalBar>
    <a href="#city">City of Oulu</a>
    <a href="#museums">Museums</a>
  </div>
  <a hnHeaderLogo href="#home">
    <svg viewBox="0 0 96 56" aria-hidden="true"><path fill="currentColor" d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z" /></svg>
    Hieno Library
  </a>
  <hn-header-menu label="Search" wide>
    <ng-icon hnIconStart name="lucideSearch" />
    <form role="search">
      <hn-field style="max-inline-size: 30rem">
        <label hnLabel>Search</label>
        <hn-search-input><input hnInput type="search" /></hn-search-input>
      </hn-field>
    </form>
  </hn-header-menu>
  <hn-header-menu label="Account">
    <ng-icon hnIconStart name="lucideUser" />
    <ul>
      <li><a hnHeaderMenuItem href="#settings" aria-current="page">Settings</a></li>
      <li><button hnHeaderMenuItem type="button">Log out</button></li>
    </ul>
  </hn-header-menu>
  <ul hnHeaderLanguages aria-label="Language">
    <li><a hnHeaderLanguage href="#fi" lang="fi" hreflang="fi">Suomi</a></li>
    <li><a hnHeaderLanguage href="#en" lang="en" hreflang="en" aria-current="true">English</a></li>
  </ul>
  <nav hnHeaderNavigation>
    <ul>
      <li><a hnHeaderLink href="#loans" aria-current="page">Loans</a></li>
      <li>
        <hn-header-submenu label="Services">
          <ul>
            <li><a hnHeaderLink href="#rooms">Rooms</a></li>
            <li>
              <hn-header-submenu label="Courses">
                <ul>
                  <li><a hnHeaderLink href="#music">Music</a></li>
                </ul>
              </hn-header-submenu>
            </li>
          </ul>
        </hn-header-submenu>
      </li>
      <li><a hnHeaderLink href="https://example.com" external>City of Oulu</a></li>
    </ul>
  </nav>
</header>`,
  }),
}

/** Every part is optional. Without a navigation, there is no menu button. */
export const Minimal: Story = {
  render: () => ({
    template: `<header hnHeader>
  <a hnHeaderLogo href="#home"><svg viewBox="0 0 96 56" aria-hidden="true"><path fill="currentColor" d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z" /></svg>Hieno Library</a>
  <a hnHeaderAction href="#login"><ng-icon hnIconStart name="lucideUser" />Log in</a>
</header>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).queryByRole('button', { name: 'Menu' }),
    ).toBeNull()
  },
}

/** Press `Tab` to see the link. */
export const SkipLink: Story = {
  render: () => ({
    template: `<a hnSkipLink href="#main-content">Skip to the content</a>
<header hnHeader>
  <a hnHeaderLogo href="#home"><svg viewBox="0 0 96 56" aria-hidden="true"><path fill="currentColor" d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z" /></svg>Hieno Library</a>
</header>
<main id="main-content"><p>The content of the page</p></main>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    const link = canvas.getByRole('link', { name: 'Skip to the content' })
    await expect(link).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('main')).toHaveFocus()
    await userEvent.tab({ shift: true })
    await userEvent.tab({ shift: true })
    await expect(link).toHaveFocus()
  },
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<header hnHeader>
  <a hnHeaderLogo href="#home">
    <svg viewBox="0 0 96 56" aria-hidden="true"><path fill="currentColor" d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z" /></svg>
    Hieno Library
  </a>
  <hn-header-menu label="Search" wide>
    <ng-icon hnIconStart name="lucideSearch" />
    <form role="search">
      <hn-field style="max-inline-size: 30rem">
        <label hnLabel>Search</label>
        <hn-search-input><input hnInput type="search" /></hn-search-input>
      </hn-field>
    </form>
  </hn-header-menu>
  <hn-header-menu label="Account">
    <ng-icon hnIconStart name="lucideUser" />
    <ul>
      <li><a hnHeaderMenuItem href="#settings" aria-current="page">Settings</a></li>
      <li><button hnHeaderMenuItem type="button">Log out</button></li>
    </ul>
  </hn-header-menu>
  <ul hnHeaderLanguages aria-label="Language">
    <li><a hnHeaderLanguage href="#fi" lang="fi" hreflang="fi">Suomi</a></li>
    <li><a hnHeaderLanguage href="#en" lang="en" hreflang="en" aria-current="true">English</a></li>
  </ul>
  <nav hnHeaderNavigation>
    <ul>
      <li><a hnHeaderLink href="#loans" aria-current="page">Loans</a></li>
      <li>
        <hn-header-submenu label="Services">
          <ul>
            <li><a hnHeaderLink href="#rooms">Rooms</a></li>
            <li>
              <hn-header-submenu label="Courses">
                <ul>
                  <li><a hnHeaderLink href="#music">Music</a></li>
                </ul>
              </hn-header-submenu>
            </li>
          </ul>
        </hn-header-submenu>
      </li>
      <li><a hnHeaderLink href="https://example.com" external>City of Oulu</a></li>
    </ul>
  </nav>
</header>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focusVisible: true } },
  render: () => ({
    template: `<header hnHeader>
  <a hnHeaderLogo href="#home">
    <svg viewBox="0 0 96 56" aria-hidden="true"><path fill="currentColor" d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z" /></svg>
    Hieno Library
  </a>
  <hn-header-menu label="Search" wide>
    <ng-icon hnIconStart name="lucideSearch" />
    <form role="search">
      <hn-field style="max-inline-size: 30rem">
        <label hnLabel>Search</label>
        <hn-search-input><input hnInput type="search" /></hn-search-input>
      </hn-field>
    </form>
  </hn-header-menu>
  <hn-header-menu label="Account">
    <ng-icon hnIconStart name="lucideUser" />
    <ul>
      <li><a hnHeaderMenuItem href="#settings" aria-current="page">Settings</a></li>
      <li><button hnHeaderMenuItem type="button">Log out</button></li>
    </ul>
  </hn-header-menu>
  <ul hnHeaderLanguages aria-label="Language">
    <li><a hnHeaderLanguage href="#fi" lang="fi" hreflang="fi">Suomi</a></li>
    <li><a hnHeaderLanguage href="#en" lang="en" hreflang="en" aria-current="true">English</a></li>
  </ul>
  <nav hnHeaderNavigation>
    <ul>
      <li><a hnHeaderLink href="#loans" aria-current="page">Loans</a></li>
      <li>
        <hn-header-submenu label="Services">
          <ul>
            <li><a hnHeaderLink href="#rooms">Rooms</a></li>
            <li>
              <hn-header-submenu label="Courses">
                <ul>
                  <li><a hnHeaderLink href="#music">Music</a></li>
                </ul>
              </hn-header-submenu>
            </li>
          </ul>
        </hn-header-submenu>
      </li>
      <li><a hnHeaderLink href="https://example.com" external>City of Oulu</a></li>
    </ul>
  </nav>
</header>`,
  }),
}

export const LongTexts: Story = {
  render: () => ({
    template: `<header hnHeader>
  <a hnHeaderLogo href="#home">
    <svg viewBox="0 0 96 56" aria-hidden="true"><path fill="currentColor" d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z" /></svg>
    Donaudampfschifffahrtsgesellschaft and its library of old words
  </a>
  <hn-header-menu label="Search" wide>
    <ng-icon hnIconStart name="lucideSearch" />
    <form role="search">
      <hn-field style="max-inline-size: 30rem">
        <label hnLabel>Search</label>
        <hn-search-input><input hnInput type="search" /></hn-search-input>
      </hn-field>
    </form>
  </hn-header-menu>
  <hn-header-menu label="Account">
    <ng-icon hnIconStart name="lucideUser" />
    <ul>
      <li><a hnHeaderMenuItem href="#settings" aria-current="page">Settings</a></li>
      <li><button hnHeaderMenuItem type="button">Log out</button></li>
    </ul>
  </hn-header-menu>
  <ul hnHeaderLanguages aria-label="Language">
    <li><a hnHeaderLanguage href="#fi" lang="fi" hreflang="fi">Suomi</a></li>
    <li><a hnHeaderLanguage href="#en" lang="en" hreflang="en" aria-current="true">English</a></li>
  </ul>
  <nav hnHeaderNavigation>
    <ul>
      <li><a hnHeaderLink href="#loans" aria-current="page">Donaudampfschifffahrtsgesellschaftskapitän</a></li>
      <li>
        <hn-header-submenu label="Services">
          <ul>
            <li><a hnHeaderLink href="#rooms">Rooms</a></li>
            <li>
              <hn-header-submenu label="Courses">
                <ul>
                  <li><a hnHeaderLink href="#music">Music</a></li>
                </ul>
              </hn-header-submenu>
            </li>
          </ul>
        </hn-header-submenu>
      </li>
      <li><a hnHeaderLink href="https://example.com" external>What else to know about old words</a></li>
    </ul>
  </nav>
</header>`,
  }),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('header')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar"><header hnHeader>
  <a hnHeaderLogo href="#home">
    <svg viewBox="0 0 96 56" aria-hidden="true"><path fill="currentColor" d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z" /></svg>
    مكتبة هيينو
  </a>
  <hn-header-menu label="بحث" wide>
    <ng-icon hnIconStart name="lucideSearch" />
    <form role="search">
      <hn-field style="max-inline-size: 30rem">
        <label hnLabel>بحث</label>
        <hn-search-input><input hnInput type="search" /></hn-search-input>
      </hn-field>
    </form>
  </hn-header-menu>
  <hn-header-menu label="حسابي">
    <ng-icon hnIconStart name="lucideUser" />
    <ul>
      <li><a hnHeaderMenuItem href="#settings" aria-current="page">الإعدادات</a></li>
      <li><button hnHeaderMenuItem type="button">خروج</button></li>
    </ul>
  </hn-header-menu>
  <ul hnHeaderLanguages aria-label="اللغة">
    <li><a hnHeaderLanguage href="#fi" lang="fi" hreflang="fi">Suomi</a></li>
    <li><a hnHeaderLanguage href="#en" lang="en" hreflang="en" aria-current="true">English</a></li>
  </ul>
  <nav hnHeaderNavigation aria-label="الرئيسية">
    <ul>
      <li><a hnHeaderLink href="#loans" aria-current="page">الاستعارة</a></li>
      <li>
        <hn-header-submenu label="الخدمات">
          <ul>
            <li><a hnHeaderLink href="#rooms">الغرف</a></li>
            <li>
              <hn-header-submenu label="الدورات">
                <ul>
                  <li><a hnHeaderLink href="#music">الموسيقى</a></li>
                </ul>
              </hn-header-submenu>
            </li>
          </ul>
        </hn-header-submenu>
      </li>
      <li><a hnHeaderLink href="https://example.com" external [texts]="{ external: 'موقع آخر' }">مدينة أولو</a></li>
    </ul>
  </nav>
</header></div>`,
  }),
}
