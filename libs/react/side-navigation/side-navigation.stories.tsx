import type { Meta, StoryObj } from '@storybook/react-vite'
import { File, Globe, Info } from 'lucide-react'
import { expect, userEvent, within } from 'storybook/test'
import {
  HnSideNavigation,
  HnSideNavigationGroup,
  HnSideNavigationLink,
} from '@hieno/react/side-navigation'

const meta: Meta<typeof HnSideNavigation> = {
  title: 'Components/Side Navigation',
  component: HnSideNavigation,
  subcomponents: { HnSideNavigationGroup, HnSideNavigationLink },
  // side-navigation.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnSideNavigation>

export const Default: Story = {
  render: () => (
    <div style={{ inlineSize: '18rem' }}>
      <HnSideNavigation label="Library">
        <ul>
          <li>
            <HnSideNavigationLink href="#start" iconStart={<Info />}>
              About us
            </HnSideNavigationLink>
          </li>
          <li>
            <HnSideNavigationGroup
              label="Loans"
              defaultOpen
              iconStart={<File />}
            >
              <ul>
                <li>
                  <HnSideNavigationLink href="#renew" aria-current="page">
                    Renew
                  </HnSideNavigationLink>
                </li>
                <li>
                  <HnSideNavigationLink href="#return">
                    Return
                  </HnSideNavigationLink>
                </li>
              </ul>
            </HnSideNavigationGroup>
          </li>
          <li>
            <HnSideNavigationLink
              href="https://example.com"
              external
              iconStart={<Globe />}
            >
              City of Oulu
            </HnSideNavigationLink>
          </li>
        </ul>
      </HnSideNavigation>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const group = canvas.getByRole('button', { name: 'Loans' })
    await expect(
      canvas.getByRole('navigation', { name: 'Library' }),
    ).toBeVisible()
    await userEvent.tab()
    await userEvent.tab()
    await expect(group).toHaveFocus()
    await expect(group).toHaveStyle({ outlineStyle: 'solid' })

    await userEvent.keyboard('{Enter}')
    await expect(canvas.queryByRole('link', { name: 'Renew' })).toBeNull()
    await userEvent.keyboard(' ')
    await expect(
      await canvas.findByRole('link', { name: 'Renew' }),
    ).toHaveAttribute('aria-current', 'page')
  },
}

/** A closed group shows that the current page is inside it. */
export const ClosedGroup: Story = {
  render: () => (
    <div style={{ inlineSize: '18rem' }}>
      <HnSideNavigation label="Library">
        <ul>
          <li>
            <HnSideNavigationLink href="#start" iconStart={<Info />}>
              About us
            </HnSideNavigationLink>
          </li>
          <li>
            <HnSideNavigationGroup label="Loans" iconStart={<File />}>
              <ul>
                <li>
                  <HnSideNavigationLink href="#renew" aria-current="page">
                    Renew
                  </HnSideNavigationLink>
                </li>
                <li>
                  <HnSideNavigationLink href="#return">
                    Return
                  </HnSideNavigationLink>
                </li>
              </ul>
            </HnSideNavigationGroup>
          </li>
          <li>
            <HnSideNavigationLink
              href="https://example.com"
              external
              iconStart={<Globe />}
            >
              City of Oulu
            </HnSideNavigationLink>
          </li>
        </ul>
      </HnSideNavigation>
    </div>
  ),
}

/** There is a line between two lists. */
export const SeveralLists: Story = {
  render: () => (
    <div style={{ inlineSize: '18rem' }}>
      <HnSideNavigation label="Library">
        <ul>
          <li>
            <HnSideNavigationLink href="#loans" aria-current="page">
              Loans
            </HnSideNavigationLink>
          </li>
          <li>
            <HnSideNavigationLink href="#rooms">Rooms</HnSideNavigationLink>
          </li>
        </ul>
        <ul>
          <li>
            <HnSideNavigationLink href="#contact">Contact</HnSideNavigationLink>
          </li>
        </ul>
      </HnSideNavigation>
    </div>
  ),
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <div style={{ inlineSize: '18rem' }}>
      <HnSideNavigation label="Library">
        <ul>
          <li>
            <HnSideNavigationLink href="#start" iconStart={<Info />}>
              About us
            </HnSideNavigationLink>
          </li>
          <li>
            <HnSideNavigationGroup
              label="Loans"
              defaultOpen
              iconStart={<File />}
            >
              <ul>
                <li>
                  <HnSideNavigationLink href="#renew" aria-current="page">
                    Renew
                  </HnSideNavigationLink>
                </li>
                <li>
                  <HnSideNavigationLink href="#return">
                    Return
                  </HnSideNavigationLink>
                </li>
              </ul>
            </HnSideNavigationGroup>
          </li>
          <li>
            <HnSideNavigationLink
              href="https://example.com"
              external
              iconStart={<Globe />}
            >
              City of Oulu
            </HnSideNavigationLink>
          </li>
        </ul>
      </HnSideNavigation>
    </div>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => (
    <div style={{ inlineSize: '18rem' }}>
      <HnSideNavigation label="Library">
        <ul>
          <li>
            <HnSideNavigationLink href="#start" iconStart={<Info />}>
              About us
            </HnSideNavigationLink>
          </li>
          <li>
            <HnSideNavigationGroup
              label="Loans"
              defaultOpen
              iconStart={<File />}
            >
              <ul>
                <li>
                  <HnSideNavigationLink href="#renew" aria-current="page">
                    Renew
                  </HnSideNavigationLink>
                </li>
                <li>
                  <HnSideNavigationLink href="#return">
                    Return
                  </HnSideNavigationLink>
                </li>
              </ul>
            </HnSideNavigationGroup>
          </li>
          <li>
            <HnSideNavigationLink
              href="https://example.com"
              external
              iconStart={<Globe />}
            >
              City of Oulu
            </HnSideNavigationLink>
          </li>
        </ul>
      </HnSideNavigation>
    </div>
  ),
}

export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '14rem' }}>
      <HnSideNavigation label="Library">
        <ul>
          <li>
            <HnSideNavigationLink href="#start" iconStart={<Info />}>
              What else to know about old words
            </HnSideNavigationLink>
          </li>
          <li>
            <HnSideNavigationGroup
              label="Loans"
              defaultOpen
              iconStart={<File />}
            >
              <ul>
                <li>
                  <HnSideNavigationLink href="#renew" aria-current="page">
                    Renew
                  </HnSideNavigationLink>
                </li>
                <li>
                  <HnSideNavigationLink href="#return">
                    Donaudampfschifffahrtsgesellschaftskapitän
                  </HnSideNavigationLink>
                </li>
              </ul>
            </HnSideNavigationGroup>
          </li>
          <li>
            <HnSideNavigationLink
              href="https://example.com"
              external
              iconStart={<Globe />}
            >
              City of Oulu
            </HnSideNavigationLink>
          </li>
        </ul>
      </HnSideNavigation>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('nav')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar" style={{ inlineSize: '18rem' }}>
      <HnSideNavigation label="المكتبة">
        <ul>
          <li>
            <HnSideNavigationLink href="#start" iconStart={<Info />}>
              من نحن
            </HnSideNavigationLink>
          </li>
          <li>
            <HnSideNavigationGroup
              label="الاستعارة"
              defaultOpen
              iconStart={<File />}
            >
              <ul>
                <li>
                  <HnSideNavigationLink href="#renew" aria-current="page">
                    تجديد
                  </HnSideNavigationLink>
                </li>
                <li>
                  <HnSideNavigationLink href="#return">
                    إرجاع
                  </HnSideNavigationLink>
                </li>
              </ul>
            </HnSideNavigationGroup>
          </li>
          <li>
            <HnSideNavigationLink
              href="https://example.com"
              external
              texts={{ external: 'موقع آخر' }}
              iconStart={<Globe />}
            >
              مدينة أولو
            </HnSideNavigationLink>
          </li>
        </ul>
      </HnSideNavigation>
    </div>
  ),
}
