import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, within } from 'storybook/test'
import {
  HnNavigationMenu,
  HnNavigationMenuLink,
  HnNavigationMenuPanel,
  HnNavigationMenuText,
} from './navigation-menu'

const meta: Meta<HnNavigationMenu> = {
  title: 'Components/Navigation Menu',
  component: HnNavigationMenu,
  subcomponents: {
    HnNavigationMenuLink,
    HnNavigationMenuPanel,
    HnNavigationMenuText,
  },
  // navigation-menu.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        HnNavigationMenu,
        HnNavigationMenuLink,
        HnNavigationMenuPanel,
        HnNavigationMenuText,
      ],
    }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnNavigationMenu>

/** `Enter` and `Space` open a panel, `Tab` moves into it, and `Escape` closes it. */
export const Default: Story = {
  render: () => ({
    template: `<nav hnNavigationMenu aria-label="Library">
  <ul>
    <li><a hnNavigationMenuLink href="#start" aria-current="page">Start</a></li>
    <li>
      <hn-navigation-menu-panel label="Services">
        <ul>
          <li><a hnNavigationMenuLink href="#rooms">Rooms <span hnNavigationMenuText>Meet with up to 12 people</span></a></li>
          <li><a hnNavigationMenuLink href="#printing">Printing <span hnNavigationMenuText>Print from your phone</span></a></li>
        </ul>
      </hn-navigation-menu-panel>
    </li>
    <li><a hnNavigationMenuLink href="#contact">Contact</a></li>
  </ul>
</nav>`,
  }),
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
  render: () => ({
    template: `<div style="block-size: 14rem">
  <nav hnNavigationMenu aria-label="Library">
    <ul>
      <li><a hnNavigationMenuLink href="#start" aria-current="page">Start</a></li>
      <li>
        <hn-navigation-menu-panel label="Services" [open]="true">
          <ul>
            <li><a hnNavigationMenuLink href="#rooms">Rooms <span hnNavigationMenuText>Meet with up to 12 people</span></a></li>
            <li><a hnNavigationMenuLink href="#printing">Printing <span hnNavigationMenuText>Print from your phone</span></a></li>
            <li><a hnNavigationMenuLink href="#music">Music</a></li>
          </ul>
        </hn-navigation-menu-panel>
      </li>
    </ul>
  </nav>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('link', { name: 'Music' }),
    ).toBeVisible()
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => ({
    template: `<nav hnNavigationMenu aria-label="Library">
  <ul>
    <li><a hnNavigationMenuLink href="#start" aria-current="page">Start</a></li>
    <li><hn-navigation-menu-panel label="Services"><ul><li><a hnNavigationMenuLink href="#rooms">Rooms</a></li></ul></hn-navigation-menu-panel></li>
  </ul>
</nav>`,
  }),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => ({
    template: `<nav hnNavigationMenu aria-label="Library">
  <ul>
    <li><a hnNavigationMenuLink href="#start" aria-current="page">Start</a></li>
    <li><hn-navigation-menu-panel label="Services"><ul><li><a hnNavigationMenuLink href="#rooms">Rooms</a></li></ul></hn-navigation-menu-panel></li>
  </ul>
</nav>`,
  }),
}

/** The row wraps, and the panel is below all of it. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div style="block-size: 20rem; inline-size: 20rem">
  <nav hnNavigationMenu aria-label="Library">
    <ul>
      <li><a hnNavigationMenuLink href="#start">Donaudampfschifffahrtsgesellschaft</a></li>
      <li>
        <hn-navigation-menu-panel label="Services for schools and daycare" [open]="true">
          <ul>
            <li><a hnNavigationMenuLink href="#rooms">Rooms <span hnNavigationMenuText>Meet with a whole class, also in the evening and at the weekend</span></a></li>
          </ul>
        </hn-navigation-menu-panel>
      </li>
    </ul>
  </nav>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation')
    await expect(nav.scrollWidth).toBe(nav.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar" style="block-size: 12rem">
  <nav hnNavigationMenu aria-label="المكتبة">
    <ul>
      <li><a hnNavigationMenuLink href="#start" aria-current="page">البداية</a></li>
      <li><hn-navigation-menu-panel label="الخدمات" [open]="true"><ul><li><a hnNavigationMenuLink href="#rooms">الغرف</a></li></ul></hn-navigation-menu-panel></li>
    </ul>
  </nav>
</div>`,
  }),
}
