import type { Meta, StoryObj } from '@storybook/react-vite'
import { Search as SearchIcon, User } from 'lucide-react'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnField, HnLabel } from '@hieno/react/field'
import { HnSearchInput } from '@hieno/react/search-input'
import {
  HnHeader,
  HnHeaderAction,
  HnHeaderActions,
  HnHeaderBar,
  HnHeaderLanguage,
  HnHeaderLanguages,
  HnHeaderLink,
  HnHeaderLogo,
  HnHeaderMenu,
  HnHeaderMenuItem,
  HnHeaderNavigation,
  HnHeaderSubmenu,
  HnHeaderTrigger,
  HnHeaderUniversalBar,
} from '@hieno/react/header'
import { HnSkipLink } from '@hieno/react/header'

const meta: Meta<typeof HnHeader> = {
  title: 'Components/Header',
  component: HnHeader,
  subcomponents: {
    HnSkipLink,
    HnHeaderAction,
    HnHeaderActions,
    HnHeaderBar,
    HnHeaderLanguage,
    HnHeaderLanguages,
    HnHeaderLink,
    HnHeaderLogo,
    HnHeaderMenu,
    HnHeaderMenuItem,
    HnHeaderNavigation,
    HnHeaderSubmenu,
    HnHeaderTrigger,
    HnHeaderUniversalBar,
  },
  // header.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
}

export default meta

type Story = StoryObj<typeof HnHeader>

export const Default: Story = {
  render: () => (
    <>
      <HnHeader>
        <HnHeaderBar>
          <HnHeaderLogo href="#home">
            <svg viewBox="0 0 96 56" aria-hidden="true">
              <path
                fill="currentColor"
                d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z"
              />
            </svg>
            Hieno Library
          </HnHeaderLogo>
          <HnHeaderActions>
            <HnHeaderMenu label="Search" wide iconStart={<SearchIcon />}>
              <form role="search">
                <HnField style={{ maxInlineSize: '30rem' }}>
                  <HnLabel>Search</HnLabel>
                  <HnSearchInput />
                </HnField>
              </form>
            </HnHeaderMenu>
            <HnHeaderMenu label="Account" iconStart={<User />}>
              <ul>
                <li>
                  <HnHeaderMenuItem href="#settings" aria-current="page">
                    Settings
                  </HnHeaderMenuItem>
                </li>
                <li>
                  <HnHeaderMenuItem render={<button type="button" />}>
                    Log out
                  </HnHeaderMenuItem>
                </li>
              </ul>
            </HnHeaderMenu>
          </HnHeaderActions>
          <HnHeaderTrigger />
          <HnHeaderLanguages aria-label="Language">
            <li>
              <HnHeaderLanguage href="#fi" lang="fi" hrefLang="fi">
                Suomi
              </HnHeaderLanguage>
            </li>
            <li>
              <HnHeaderLanguage
                href="#en"
                lang="en"
                hrefLang="en"
                aria-current="true"
              >
                English
              </HnHeaderLanguage>
            </li>
          </HnHeaderLanguages>
        </HnHeaderBar>
        <HnHeaderNavigation>
          <ul>
            <li>
              <HnHeaderLink href="#loans" aria-current="page">
                Loans
              </HnHeaderLink>
            </li>
            <li>
              <HnHeaderSubmenu label="Services">
                <ul>
                  <li>
                    <HnHeaderLink href="#rooms">Rooms</HnHeaderLink>
                  </li>
                  <li>
                    <HnHeaderSubmenu label="Courses">
                      <ul>
                        <li>
                          <HnHeaderLink href="#music">Music</HnHeaderLink>
                        </li>
                      </ul>
                    </HnHeaderSubmenu>
                  </li>
                </ul>
              </HnHeaderSubmenu>
            </li>
            <li>
              <HnHeaderLink href="https://example.com" external>
                City of Oulu
              </HnHeaderLink>
            </li>
          </ul>
        </HnHeaderNavigation>
      </HnHeader>
      <div style={{ blockSize: '20rem' }} />
    </>
  ),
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
  render: () => (
    <>
      <HnHeader>
        <HnHeaderBar>
          <HnHeaderLogo href="#home">
            <svg viewBox="0 0 96 56" aria-hidden="true">
              <path
                fill="currentColor"
                d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z"
              />
            </svg>
            Hieno Library
          </HnHeaderLogo>
          <HnHeaderActions>
            <HnHeaderMenu label="Search" wide iconStart={<SearchIcon />}>
              <form role="search">
                <HnField style={{ maxInlineSize: '30rem' }}>
                  <HnLabel>Search</HnLabel>
                  <HnSearchInput />
                </HnField>
              </form>
            </HnHeaderMenu>
            <HnHeaderMenu label="Account" defaultOpen iconStart={<User />}>
              <ul>
                <li>
                  <HnHeaderMenuItem href="#settings" aria-current="page">
                    Settings
                  </HnHeaderMenuItem>
                </li>
                <li>
                  <HnHeaderMenuItem render={<button type="button" />}>
                    Log out
                  </HnHeaderMenuItem>
                </li>
              </ul>
            </HnHeaderMenu>
          </HnHeaderActions>
          <HnHeaderTrigger />
          <HnHeaderLanguages aria-label="Language">
            <li>
              <HnHeaderLanguage href="#fi" lang="fi" hrefLang="fi">
                Suomi
              </HnHeaderLanguage>
            </li>
            <li>
              <HnHeaderLanguage
                href="#en"
                lang="en"
                hrefLang="en"
                aria-current="true"
              >
                English
              </HnHeaderLanguage>
            </li>
          </HnHeaderLanguages>
        </HnHeaderBar>
        <HnHeaderNavigation>
          <ul>
            <li>
              <HnHeaderLink href="#loans" aria-current="page">
                Loans
              </HnHeaderLink>
            </li>
            <li>
              <HnHeaderSubmenu label="Services">
                <ul>
                  <li>
                    <HnHeaderLink href="#rooms">Rooms</HnHeaderLink>
                  </li>
                  <li>
                    <HnHeaderSubmenu label="Courses">
                      <ul>
                        <li>
                          <HnHeaderLink href="#music">Music</HnHeaderLink>
                        </li>
                      </ul>
                    </HnHeaderSubmenu>
                  </li>
                </ul>
              </HnHeaderSubmenu>
            </li>
            <li>
              <HnHeaderLink href="https://example.com" external>
                City of Oulu
              </HnHeaderLink>
            </li>
          </ul>
        </HnHeaderNavigation>
      </HnHeader>
      <div style={{ blockSize: '14rem' }} />
    </>
  ),
}

/** With `wide`, the panel is as wide as the header. */
export const Search: Story = {
  render: () => (
    <>
      <HnHeader>
        <HnHeaderBar>
          <HnHeaderLogo href="#home">
            <svg viewBox="0 0 96 56" aria-hidden="true">
              <path
                fill="currentColor"
                d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z"
              />
            </svg>
            Hieno Library
          </HnHeaderLogo>
          <HnHeaderActions>
            <HnHeaderMenu
              label="Search"
              wide
              defaultOpen
              iconStart={<SearchIcon />}
            >
              <form role="search">
                <HnField style={{ maxInlineSize: '30rem' }}>
                  <HnLabel>Search</HnLabel>
                  <HnSearchInput />
                </HnField>
              </form>
            </HnHeaderMenu>
            <HnHeaderMenu label="Account" iconStart={<User />}>
              <ul>
                <li>
                  <HnHeaderMenuItem href="#settings" aria-current="page">
                    Settings
                  </HnHeaderMenuItem>
                </li>
                <li>
                  <HnHeaderMenuItem render={<button type="button" />}>
                    Log out
                  </HnHeaderMenuItem>
                </li>
              </ul>
            </HnHeaderMenu>
          </HnHeaderActions>
          <HnHeaderTrigger />
          <HnHeaderLanguages aria-label="Language">
            <li>
              <HnHeaderLanguage href="#fi" lang="fi" hrefLang="fi">
                Suomi
              </HnHeaderLanguage>
            </li>
            <li>
              <HnHeaderLanguage
                href="#en"
                lang="en"
                hrefLang="en"
                aria-current="true"
              >
                English
              </HnHeaderLanguage>
            </li>
          </HnHeaderLanguages>
        </HnHeaderBar>
        <HnHeaderNavigation>
          <ul>
            <li>
              <HnHeaderLink href="#loans" aria-current="page">
                Loans
              </HnHeaderLink>
            </li>
            <li>
              <HnHeaderSubmenu label="Services">
                <ul>
                  <li>
                    <HnHeaderLink href="#rooms">Rooms</HnHeaderLink>
                  </li>
                  <li>
                    <HnHeaderSubmenu label="Courses">
                      <ul>
                        <li>
                          <HnHeaderLink href="#music">Music</HnHeaderLink>
                        </li>
                      </ul>
                    </HnHeaderSubmenu>
                  </li>
                </ul>
              </HnHeaderSubmenu>
            </li>
            <li>
              <HnHeaderLink href="https://example.com" external>
                City of Oulu
              </HnHeaderLink>
            </li>
          </ul>
        </HnHeaderNavigation>
      </HnHeader>
      <div style={{ blockSize: '14rem' }} />
    </>
  ),
}

export const Submenu: Story = {
  render: () => (
    <>
      <HnHeader>
        <HnHeaderBar>
          <HnHeaderLogo href="#home">
            <svg viewBox="0 0 96 56" aria-hidden="true">
              <path
                fill="currentColor"
                d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z"
              />
            </svg>
            Hieno Library
          </HnHeaderLogo>
          <HnHeaderActions>
            <HnHeaderMenu label="Search" wide iconStart={<SearchIcon />}>
              <form role="search">
                <HnField style={{ maxInlineSize: '30rem' }}>
                  <HnLabel>Search</HnLabel>
                  <HnSearchInput />
                </HnField>
              </form>
            </HnHeaderMenu>
            <HnHeaderMenu label="Account" iconStart={<User />}>
              <ul>
                <li>
                  <HnHeaderMenuItem href="#settings" aria-current="page">
                    Settings
                  </HnHeaderMenuItem>
                </li>
                <li>
                  <HnHeaderMenuItem render={<button type="button" />}>
                    Log out
                  </HnHeaderMenuItem>
                </li>
              </ul>
            </HnHeaderMenu>
          </HnHeaderActions>
          <HnHeaderTrigger />
          <HnHeaderLanguages aria-label="Language">
            <li>
              <HnHeaderLanguage href="#fi" lang="fi" hrefLang="fi">
                Suomi
              </HnHeaderLanguage>
            </li>
            <li>
              <HnHeaderLanguage
                href="#en"
                lang="en"
                hrefLang="en"
                aria-current="true"
              >
                English
              </HnHeaderLanguage>
            </li>
          </HnHeaderLanguages>
        </HnHeaderBar>
        <HnHeaderNavigation>
          <ul>
            <li>
              <HnHeaderLink href="#loans" aria-current="page">
                Loans
              </HnHeaderLink>
            </li>
            <li>
              <HnHeaderSubmenu defaultOpen label="Services">
                <ul>
                  <li>
                    <HnHeaderLink href="#rooms">Rooms</HnHeaderLink>
                  </li>
                  <li>
                    <HnHeaderSubmenu defaultOpen label="Courses">
                      <ul>
                        <li>
                          <HnHeaderLink href="#music">Music</HnHeaderLink>
                        </li>
                      </ul>
                    </HnHeaderSubmenu>
                  </li>
                </ul>
              </HnHeaderSubmenu>
            </li>
            <li>
              <HnHeaderLink href="https://example.com" external>
                City of Oulu
              </HnHeaderLink>
            </li>
          </ul>
        </HnHeaderNavigation>
      </HnHeader>
      <div style={{ blockSize: '14rem' }} />
    </>
  ),
}

/** Links to other sites of the same organisation. */
export const UniversalBar: Story = {
  render: () => (
    <HnHeader
      universalBar={
        <HnHeaderUniversalBar>
          <a href="#city">City of Oulu</a>
          <a href="#museums">Museums</a>
        </HnHeaderUniversalBar>
      }
    >
      <HnHeaderBar>
        <HnHeaderLogo href="#home">
          <svg viewBox="0 0 96 56" aria-hidden="true">
            <path
              fill="currentColor"
              d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z"
            />
          </svg>
          Hieno Library
        </HnHeaderLogo>
        <HnHeaderActions>
          <HnHeaderMenu label="Search" wide iconStart={<SearchIcon />}>
            <form role="search">
              <HnField style={{ maxInlineSize: '30rem' }}>
                <HnLabel>Search</HnLabel>
                <HnSearchInput />
              </HnField>
            </form>
          </HnHeaderMenu>
          <HnHeaderMenu label="Account" iconStart={<User />}>
            <ul>
              <li>
                <HnHeaderMenuItem href="#settings" aria-current="page">
                  Settings
                </HnHeaderMenuItem>
              </li>
              <li>
                <HnHeaderMenuItem render={<button type="button" />}>
                  Log out
                </HnHeaderMenuItem>
              </li>
            </ul>
          </HnHeaderMenu>
        </HnHeaderActions>
        <HnHeaderTrigger />
        <HnHeaderLanguages aria-label="Language">
          <li>
            <HnHeaderLanguage href="#fi" lang="fi" hrefLang="fi">
              Suomi
            </HnHeaderLanguage>
          </li>
          <li>
            <HnHeaderLanguage
              href="#en"
              lang="en"
              hrefLang="en"
              aria-current="true"
            >
              English
            </HnHeaderLanguage>
          </li>
        </HnHeaderLanguages>
      </HnHeaderBar>
      <HnHeaderNavigation>
        <ul>
          <li>
            <HnHeaderLink href="#loans" aria-current="page">
              Loans
            </HnHeaderLink>
          </li>
          <li>
            <HnHeaderSubmenu label="Services">
              <ul>
                <li>
                  <HnHeaderLink href="#rooms">Rooms</HnHeaderLink>
                </li>
                <li>
                  <HnHeaderSubmenu label="Courses">
                    <ul>
                      <li>
                        <HnHeaderLink href="#music">Music</HnHeaderLink>
                      </li>
                    </ul>
                  </HnHeaderSubmenu>
                </li>
              </ul>
            </HnHeaderSubmenu>
          </li>
          <li>
            <HnHeaderLink href="https://example.com" external>
              City of Oulu
            </HnHeaderLink>
          </li>
        </ul>
      </HnHeaderNavigation>
    </HnHeader>
  ),
}

/** Every part is optional. Without a navigation, there is no menu button. */
export const Minimal: Story = {
  render: () => (
    <HnHeader>
      <HnHeaderBar>
        <HnHeaderLogo href="#home">
          <svg viewBox="0 0 96 56" aria-hidden="true">
            <path
              fill="currentColor"
              d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z"
            />
          </svg>
          Hieno Library
        </HnHeaderLogo>
        <HnHeaderActions>
          <HnHeaderAction render={<a href="#login" />} iconStart={<User />}>
            Log in
          </HnHeaderAction>
        </HnHeaderActions>
      </HnHeaderBar>
    </HnHeader>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).queryByRole('button', { name: 'Menu' }),
    ).toBeNull()
  },
}

/** Press `Tab` to see the link. */
export const SkipLink: Story = {
  render: () => (
    <>
      <HnSkipLink href="#main-content">Skip to the content</HnSkipLink>
      <HnHeader>
        <HnHeaderBar>
          <HnHeaderLogo href="#home">
            <svg viewBox="0 0 96 56" aria-hidden="true">
              <path
                fill="currentColor"
                d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z"
              />
            </svg>
            Hieno Library
          </HnHeaderLogo>
        </HnHeaderBar>
      </HnHeader>
      <main id="main-content">
        <p>The content of the page</p>
      </main>
    </>
  ),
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
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnHeader>
      <HnHeaderBar>
        <HnHeaderLogo href="#home">
          <svg viewBox="0 0 96 56" aria-hidden="true">
            <path
              fill="currentColor"
              d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z"
            />
          </svg>
          Hieno Library
        </HnHeaderLogo>
        <HnHeaderActions>
          <HnHeaderMenu label="Search" wide iconStart={<SearchIcon />}>
            <form role="search">
              <HnField style={{ maxInlineSize: '30rem' }}>
                <HnLabel>Search</HnLabel>
                <HnSearchInput />
              </HnField>
            </form>
          </HnHeaderMenu>
          <HnHeaderMenu label="Account" iconStart={<User />}>
            <ul>
              <li>
                <HnHeaderMenuItem href="#settings" aria-current="page">
                  Settings
                </HnHeaderMenuItem>
              </li>
              <li>
                <HnHeaderMenuItem render={<button type="button" />}>
                  Log out
                </HnHeaderMenuItem>
              </li>
            </ul>
          </HnHeaderMenu>
        </HnHeaderActions>
        <HnHeaderTrigger />
        <HnHeaderLanguages aria-label="Language">
          <li>
            <HnHeaderLanguage href="#fi" lang="fi" hrefLang="fi">
              Suomi
            </HnHeaderLanguage>
          </li>
          <li>
            <HnHeaderLanguage
              href="#en"
              lang="en"
              hrefLang="en"
              aria-current="true"
            >
              English
            </HnHeaderLanguage>
          </li>
        </HnHeaderLanguages>
      </HnHeaderBar>
      <HnHeaderNavigation>
        <ul>
          <li>
            <HnHeaderLink href="#loans" aria-current="page">
              Loans
            </HnHeaderLink>
          </li>
          <li>
            <HnHeaderSubmenu label="Services">
              <ul>
                <li>
                  <HnHeaderLink href="#rooms">Rooms</HnHeaderLink>
                </li>
                <li>
                  <HnHeaderSubmenu label="Courses">
                    <ul>
                      <li>
                        <HnHeaderLink href="#music">Music</HnHeaderLink>
                      </li>
                    </ul>
                  </HnHeaderSubmenu>
                </li>
              </ul>
            </HnHeaderSubmenu>
          </li>
          <li>
            <HnHeaderLink href="https://example.com" external>
              City of Oulu
            </HnHeaderLink>
          </li>
        </ul>
      </HnHeaderNavigation>
    </HnHeader>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => (
    <HnHeader>
      <HnHeaderBar>
        <HnHeaderLogo href="#home">
          <svg viewBox="0 0 96 56" aria-hidden="true">
            <path
              fill="currentColor"
              d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z"
            />
          </svg>
          Hieno Library
        </HnHeaderLogo>
        <HnHeaderActions>
          <HnHeaderMenu label="Search" wide iconStart={<SearchIcon />}>
            <form role="search">
              <HnField style={{ maxInlineSize: '30rem' }}>
                <HnLabel>Search</HnLabel>
                <HnSearchInput />
              </HnField>
            </form>
          </HnHeaderMenu>
          <HnHeaderMenu label="Account" iconStart={<User />}>
            <ul>
              <li>
                <HnHeaderMenuItem href="#settings" aria-current="page">
                  Settings
                </HnHeaderMenuItem>
              </li>
              <li>
                <HnHeaderMenuItem render={<button type="button" />}>
                  Log out
                </HnHeaderMenuItem>
              </li>
            </ul>
          </HnHeaderMenu>
        </HnHeaderActions>
        <HnHeaderTrigger />
        <HnHeaderLanguages aria-label="Language">
          <li>
            <HnHeaderLanguage href="#fi" lang="fi" hrefLang="fi">
              Suomi
            </HnHeaderLanguage>
          </li>
          <li>
            <HnHeaderLanguage
              href="#en"
              lang="en"
              hrefLang="en"
              aria-current="true"
            >
              English
            </HnHeaderLanguage>
          </li>
        </HnHeaderLanguages>
      </HnHeaderBar>
      <HnHeaderNavigation>
        <ul>
          <li>
            <HnHeaderLink href="#loans" aria-current="page">
              Loans
            </HnHeaderLink>
          </li>
          <li>
            <HnHeaderSubmenu label="Services">
              <ul>
                <li>
                  <HnHeaderLink href="#rooms">Rooms</HnHeaderLink>
                </li>
                <li>
                  <HnHeaderSubmenu label="Courses">
                    <ul>
                      <li>
                        <HnHeaderLink href="#music">Music</HnHeaderLink>
                      </li>
                    </ul>
                  </HnHeaderSubmenu>
                </li>
              </ul>
            </HnHeaderSubmenu>
          </li>
          <li>
            <HnHeaderLink href="https://example.com" external>
              City of Oulu
            </HnHeaderLink>
          </li>
        </ul>
      </HnHeaderNavigation>
    </HnHeader>
  ),
}

export const LongTexts: Story = {
  render: () => (
    <HnHeader>
      <HnHeaderBar>
        <HnHeaderLogo href="#home">
          <svg viewBox="0 0 96 56" aria-hidden="true">
            <path
              fill="currentColor"
              d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z"
            />
          </svg>
          Donaudampfschifffahrtsgesellschaft and its library of old words
        </HnHeaderLogo>
        <HnHeaderActions>
          <HnHeaderMenu label="Search" wide iconStart={<SearchIcon />}>
            <form role="search">
              <HnField style={{ maxInlineSize: '30rem' }}>
                <HnLabel>Search</HnLabel>
                <HnSearchInput />
              </HnField>
            </form>
          </HnHeaderMenu>
          <HnHeaderMenu label="Account" iconStart={<User />}>
            <ul>
              <li>
                <HnHeaderMenuItem href="#settings" aria-current="page">
                  Settings
                </HnHeaderMenuItem>
              </li>
              <li>
                <HnHeaderMenuItem render={<button type="button" />}>
                  Log out
                </HnHeaderMenuItem>
              </li>
            </ul>
          </HnHeaderMenu>
        </HnHeaderActions>
        <HnHeaderTrigger />
        <HnHeaderLanguages aria-label="Language">
          <li>
            <HnHeaderLanguage href="#fi" lang="fi" hrefLang="fi">
              Suomi
            </HnHeaderLanguage>
          </li>
          <li>
            <HnHeaderLanguage
              href="#en"
              lang="en"
              hrefLang="en"
              aria-current="true"
            >
              English
            </HnHeaderLanguage>
          </li>
        </HnHeaderLanguages>
      </HnHeaderBar>
      <HnHeaderNavigation>
        <ul>
          <li>
            <HnHeaderLink href="#loans" aria-current="page">
              Donaudampfschifffahrtsgesellschaftskapitän
            </HnHeaderLink>
          </li>
          <li>
            <HnHeaderSubmenu label="Services">
              <ul>
                <li>
                  <HnHeaderLink href="#rooms">Rooms</HnHeaderLink>
                </li>
                <li>
                  <HnHeaderSubmenu label="Courses">
                    <ul>
                      <li>
                        <HnHeaderLink href="#music">Music</HnHeaderLink>
                      </li>
                    </ul>
                  </HnHeaderSubmenu>
                </li>
              </ul>
            </HnHeaderSubmenu>
          </li>
          <li>
            <HnHeaderLink href="https://example.com" external>
              What else to know about old words
            </HnHeaderLink>
          </li>
        </ul>
      </HnHeaderNavigation>
    </HnHeader>
  ),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('header')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnHeader>
        <HnHeaderBar>
          <HnHeaderLogo href="#home">
            <svg viewBox="0 0 96 56" aria-hidden="true">
              <path
                fill="currentColor"
                d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z"
              />
            </svg>
            مكتبة هيينو
          </HnHeaderLogo>
          <HnHeaderActions>
            <HnHeaderMenu label="بحث" wide iconStart={<SearchIcon />}>
              <form role="search">
                <HnField style={{ maxInlineSize: '30rem' }}>
                  <HnLabel>بحث</HnLabel>
                  <HnSearchInput />
                </HnField>
              </form>
            </HnHeaderMenu>
            <HnHeaderMenu label="حسابي" iconStart={<User />}>
              <ul>
                <li>
                  <HnHeaderMenuItem href="#settings" aria-current="page">
                    الإعدادات
                  </HnHeaderMenuItem>
                </li>
                <li>
                  <HnHeaderMenuItem render={<button type="button" />}>
                    خروج
                  </HnHeaderMenuItem>
                </li>
              </ul>
            </HnHeaderMenu>
          </HnHeaderActions>
          <HnHeaderTrigger />
          <HnHeaderLanguages aria-label="اللغة">
            <li>
              <HnHeaderLanguage href="#fi" lang="fi" hrefLang="fi">
                Suomi
              </HnHeaderLanguage>
            </li>
            <li>
              <HnHeaderLanguage
                href="#en"
                lang="en"
                hrefLang="en"
                aria-current="true"
              >
                English
              </HnHeaderLanguage>
            </li>
          </HnHeaderLanguages>
        </HnHeaderBar>
        <HnHeaderNavigation aria-label="الرئيسية">
          <ul>
            <li>
              <HnHeaderLink href="#loans" aria-current="page">
                الاستعارة
              </HnHeaderLink>
            </li>
            <li>
              <HnHeaderSubmenu label="الخدمات">
                <ul>
                  <li>
                    <HnHeaderLink href="#rooms">الغرف</HnHeaderLink>
                  </li>
                  <li>
                    <HnHeaderSubmenu label="الدورات">
                      <ul>
                        <li>
                          <HnHeaderLink href="#music">الموسيقى</HnHeaderLink>
                        </li>
                      </ul>
                    </HnHeaderSubmenu>
                  </li>
                </ul>
              </HnHeaderSubmenu>
            </li>
            <li>
              <HnHeaderLink
                href="https://example.com"
                external
                texts={{ external: 'موقع آخر' }}
              >
                مدينة أولو
              </HnHeaderLink>
            </li>
          </ul>
        </HnHeaderNavigation>
      </HnHeader>
    </div>
  ),
}
