import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import {
  HnNavigationMenu,
  HnNavigationMenuLink,
  HnNavigationMenuPanel,
  HnNavigationMenuText,
} from '@hieno/react/navigation-menu'

const meta: Meta<typeof HnNavigationMenu> = {
  title: 'Components/Navigation Menu',
  component: HnNavigationMenu,
  subcomponents: {
    HnNavigationMenuLink,
    HnNavigationMenuPanel,
    HnNavigationMenuText,
  },
  // navigation-menu.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnNavigationMenu>

/** `Enter` and `Space` open a panel, `Tab` moves into it, and `Escape` closes it. */
export const Default: Story = {
  render: () => (
    <HnNavigationMenu aria-label="Library">
      <ul>
        <li>
          <HnNavigationMenuLink href="#start" aria-current="page">
            Start
          </HnNavigationMenuLink>
        </li>
        <li>
          <HnNavigationMenuPanel label="Services">
            <ul>
              <li>
                <HnNavigationMenuLink href="#rooms">
                  Rooms{' '}
                  <HnNavigationMenuText>
                    Meet with up to 12 people
                  </HnNavigationMenuText>
                </HnNavigationMenuLink>
              </li>
              <li>
                <HnNavigationMenuLink href="#printing">
                  Printing{' '}
                  <HnNavigationMenuText>
                    Print from your phone
                  </HnNavigationMenuText>
                </HnNavigationMenuLink>
              </li>
            </ul>
          </HnNavigationMenuPanel>
        </li>
        <li>
          <HnNavigationMenuLink href="#contact">Contact</HnNavigationMenuLink>
        </li>
      </ul>
    </HnNavigationMenu>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole('button', { name: 'Services' })
    await userEvent.tab()
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(button).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await userEvent.tab()
    await expect(
      canvas.getByRole('link', { name: 'Rooms Meet with up to 12 people' }),
    ).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await expect(button).toHaveFocus()
    await expect(button).toHaveAttribute('aria-expanded', 'false')

    // The panel covers the page, so it closes when people go on.
    await userEvent.keyboard(' ')
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    const contact = canvas.getByRole('link', { name: 'Contact' })
    await expect(contact).toHaveFocus()
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    contact.blur()
  },
}

export const Open: Story = {
  render: () => (
    <div style={{ blockSize: '14rem' }}>
      <HnNavigationMenu aria-label="Library">
        <ul>
          <li>
            <HnNavigationMenuLink href="#start" aria-current="page">
              Start
            </HnNavigationMenuLink>
          </li>
          <li>
            <HnNavigationMenuPanel label="Services" defaultOpen>
              <ul>
                <li>
                  <HnNavigationMenuLink href="#rooms">
                    Rooms{' '}
                    <HnNavigationMenuText>
                      Meet with up to 12 people
                    </HnNavigationMenuText>
                  </HnNavigationMenuLink>
                </li>
                <li>
                  <HnNavigationMenuLink href="#printing">
                    Printing{' '}
                    <HnNavigationMenuText>
                      Print from your phone
                    </HnNavigationMenuText>
                  </HnNavigationMenuLink>
                </li>
                <li>
                  <HnNavigationMenuLink href="#music">
                    Music
                  </HnNavigationMenuLink>
                </li>
              </ul>
            </HnNavigationMenuPanel>
          </li>
        </ul>
      </HnNavigationMenu>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('link', { name: 'Music' }),
    ).toBeVisible()
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnNavigationMenu aria-label="Library">
      <ul>
        <li>
          <HnNavigationMenuLink href="#start" aria-current="page">
            Start
          </HnNavigationMenuLink>
        </li>
        <li>
          <HnNavigationMenuPanel label="Services">
            <ul>
              <li>
                <HnNavigationMenuLink href="#rooms">Rooms</HnNavigationMenuLink>
              </li>
            </ul>
          </HnNavigationMenuPanel>
        </li>
      </ul>
    </HnNavigationMenu>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => (
    <HnNavigationMenu aria-label="Library">
      <ul>
        <li>
          <HnNavigationMenuLink href="#start" aria-current="page">
            Start
          </HnNavigationMenuLink>
        </li>
        <li>
          <HnNavigationMenuPanel label="Services">
            <ul>
              <li>
                <HnNavigationMenuLink href="#rooms">Rooms</HnNavigationMenuLink>
              </li>
            </ul>
          </HnNavigationMenuPanel>
        </li>
      </ul>
    </HnNavigationMenu>
  ),
}

/** The row wraps, and the panel is below all of it. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ blockSize: '20rem', inlineSize: '20rem' }}>
      <HnNavigationMenu aria-label="Library">
        <ul>
          <li>
            <HnNavigationMenuLink href="#start">
              Donaudampfschifffahrtsgesellschaft
            </HnNavigationMenuLink>
          </li>
          <li>
            <HnNavigationMenuPanel
              label="Services for schools and daycare"
              defaultOpen
            >
              <ul>
                <li>
                  <HnNavigationMenuLink href="#rooms">
                    Rooms{' '}
                    <HnNavigationMenuText>
                      Meet with a whole class, also in the evening and at the
                      weekend
                    </HnNavigationMenuText>
                  </HnNavigationMenuLink>
                </li>
              </ul>
            </HnNavigationMenuPanel>
          </li>
        </ul>
      </HnNavigationMenu>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation')
    await expect(nav.scrollWidth).toBe(nav.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar" style={{ blockSize: '12rem' }}>
      <HnNavigationMenu aria-label="المكتبة">
        <ul>
          <li>
            <HnNavigationMenuLink href="#start" aria-current="page">
              البداية
            </HnNavigationMenuLink>
          </li>
          <li>
            <HnNavigationMenuPanel label="الخدمات" defaultOpen>
              <ul>
                <li>
                  <HnNavigationMenuLink href="#rooms">
                    الغرف
                  </HnNavigationMenuLink>
                </li>
              </ul>
            </HnNavigationMenuPanel>
          </li>
        </ul>
      </HnNavigationMenu>
    </div>
  ),
}
