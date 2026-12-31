import type { Meta, StoryObj } from '@storybook/react-vite'
import { Info } from 'lucide-react'
import type { CSSProperties } from 'react'
import { expect, userEvent, within } from 'storybook/test'
import {
  HnFooter,
  HnFooterBackToTop,
  HnFooterBase,
  HnFooterGroup,
  HnFooterGroupHeading,
  HnFooterLink,
  HnFooterLogo,
  HnFooterNavigation,
  HnFooterTitle,
  HnFooterUtilities,
} from '@hieno/react/footer'

const meta: Meta<typeof HnFooter> = {
  title: 'Components/Footer',
  component: HnFooter,
  subcomponents: {
    HnFooterBackToTop,
    HnFooterBase,
    HnFooterGroup,
    HnFooterGroupHeading,
    HnFooterLink,
    HnFooterLogo,
    HnFooterNavigation,
    HnFooterTitle,
    HnFooterUtilities,
  },
  // footer.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
}

export default meta

type Story = StoryObj<typeof HnFooter>

export const Default: Story = {
  render: () => (
    <HnFooter>
      <HnFooterTitle>Hieno Library</HnFooterTitle>
      <HnFooterNavigation>
        <HnFooterGroup>
          <HnFooterGroupHeading>Loans</HnFooterGroupHeading>
          <ul>
            <li>
              <HnFooterLink href="#l">Renew</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">Return</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">Reserve</HnFooterLink>
            </li>
          </ul>
        </HnFooterGroup>
        <HnFooterGroup>
          <HnFooterGroupHeading>Rooms</HnFooterGroupHeading>
          <ul>
            <li>
              <HnFooterLink href="#l">Book a room</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">Equipment</HnFooterLink>
            </li>
          </ul>
        </HnFooterGroup>
        <HnFooterGroup>
          <HnFooterGroupHeading>Events</HnFooterGroupHeading>
          <ul>
            <li>
              <HnFooterLink href="#l">Music</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">Films</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">For children</HnFooterLink>
            </li>
          </ul>
        </HnFooterGroup>
        <HnFooterGroup>
          <HnFooterGroupHeading>About us</HnFooterGroupHeading>
          <ul>
            <li>
              <HnFooterLink href="#l">Opening hours</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">Contact</HnFooterLink>
            </li>
          </ul>
        </HnFooterGroup>
      </HnFooterNavigation>
      <HnFooterUtilities>
        <ul>
          <li>
            <HnFooterLink href="#chat" iconStart={<Info />}>
              Ask us
            </HnFooterLink>
          </li>
        </ul>
        <ul>
          <li>
            <HnFooterLink href="https://example.com" external>
              Pictures of the library
            </HnFooterLink>
          </li>
        </ul>
      </HnFooterUtilities>
      <HnFooterBase>
        <HnFooterLogo href="#home" aria-label="Hieno Library">
          <svg viewBox="0 0 96 56" aria-hidden="true">
            <path
              fill="currentColor"
              d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z"
            />
          </svg>
        </HnFooterLogo>
        <p>© Hieno Library</p>
        <ul>
          <li>
            <HnFooterLink href="#p">Accessibility</HnFooterLink>
          </li>
          <li>
            <HnFooterLink href="#p">Privacy</HnFooterLink>
          </li>
        </ul>
        <HnFooterBackToTop />
      </HnFooterBase>
    </HnFooter>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('contentinfo')).toBeVisible()
    await userEvent.tab()
    const link = canvas.getByRole('link', { name: 'Renew' })
    await expect(link).toHaveFocus()
    await expect(link).toHaveStyle({ outlineStyle: 'solid' })
    await expect(
      canvas.getByRole('button', { name: 'Back to top' }),
    ).toBeVisible()
  },
}

/** A short navigation needs no groups. */
export const Links: Story = {
  render: () => (
    <HnFooter>
      <HnFooterTitle>Hieno Library</HnFooterTitle>
      <HnFooterNavigation>
        <ul>
          <li>
            <HnFooterLink href="#l">Loans</HnFooterLink>
          </li>
          <li>
            <HnFooterLink href="#l">Rooms</HnFooterLink>
          </li>
          <li>
            <HnFooterLink href="#l">Events</HnFooterLink>
          </li>
          <li>
            <HnFooterLink href="#l">Music</HnFooterLink>
          </li>
          <li>
            <HnFooterLink href="#l">Films</HnFooterLink>
          </li>
          <li>
            <HnFooterLink href="#l">Opening hours</HnFooterLink>
          </li>
        </ul>
      </HnFooterNavigation>
    </HnFooter>
  ),
}

export const Minimal: Story = {
  render: () => (
    <HnFooter>
      <HnFooterBase>
        <p>© Hieno Library</p>
        <ul>
          <li>
            <HnFooterLink href="#privacy">Privacy</HnFooterLink>
          </li>
        </ul>
      </HnFooterBase>
    </HnFooter>
  ),
}

export const Colours: Story = {
  render: () => (
    <HnFooter
      style={
        {
          '--hn-footer-background': 'var(--hn-color-action)',
          '--hn-footer-color': 'var(--hn-color-on-action)',
          '--hn-footer-divider-color': 'currentcolor',
        } as CSSProperties
      }
    >
      <HnFooterTitle>Hieno Library</HnFooterTitle>
      <HnFooterNavigation>
        <HnFooterGroup>
          <HnFooterGroupHeading>Loans</HnFooterGroupHeading>
          <ul>
            <li>
              <HnFooterLink href="#l">Renew</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">Return</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">Reserve</HnFooterLink>
            </li>
          </ul>
        </HnFooterGroup>
        <HnFooterGroup>
          <HnFooterGroupHeading>Rooms</HnFooterGroupHeading>
          <ul>
            <li>
              <HnFooterLink href="#l">Book a room</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">Equipment</HnFooterLink>
            </li>
          </ul>
        </HnFooterGroup>
        <HnFooterGroup>
          <HnFooterGroupHeading>Events</HnFooterGroupHeading>
          <ul>
            <li>
              <HnFooterLink href="#l">Music</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">Films</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">For children</HnFooterLink>
            </li>
          </ul>
        </HnFooterGroup>
        <HnFooterGroup>
          <HnFooterGroupHeading>About us</HnFooterGroupHeading>
          <ul>
            <li>
              <HnFooterLink href="#l">Opening hours</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">Contact</HnFooterLink>
            </li>
          </ul>
        </HnFooterGroup>
      </HnFooterNavigation>
      <HnFooterUtilities>
        <ul>
          <li>
            <HnFooterLink href="#chat" iconStart={<Info />}>
              Ask us
            </HnFooterLink>
          </li>
        </ul>
        <ul>
          <li>
            <HnFooterLink href="https://example.com" external>
              Pictures of the library
            </HnFooterLink>
          </li>
        </ul>
      </HnFooterUtilities>
      <HnFooterBase>
        <HnFooterLogo href="#home" aria-label="Hieno Library">
          <svg viewBox="0 0 96 56" aria-hidden="true">
            <path
              fill="currentColor"
              d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z"
            />
          </svg>
        </HnFooterLogo>
        <p>© Hieno Library</p>
        <ul>
          <li>
            <HnFooterLink href="#p">Accessibility</HnFooterLink>
          </li>
          <li>
            <HnFooterLink href="#p">Privacy</HnFooterLink>
          </li>
        </ul>
        <HnFooterBackToTop />
      </HnFooterBase>
    </HnFooter>
  ),
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnFooter>
      <HnFooterTitle>Hieno Library</HnFooterTitle>
      <HnFooterNavigation>
        <HnFooterGroup>
          <HnFooterGroupHeading>Loans</HnFooterGroupHeading>
          <ul>
            <li>
              <HnFooterLink href="#l">Renew</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">Return</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">Reserve</HnFooterLink>
            </li>
          </ul>
        </HnFooterGroup>
        <HnFooterGroup>
          <HnFooterGroupHeading>Rooms</HnFooterGroupHeading>
          <ul>
            <li>
              <HnFooterLink href="#l">Book a room</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">Equipment</HnFooterLink>
            </li>
          </ul>
        </HnFooterGroup>
        <HnFooterGroup>
          <HnFooterGroupHeading>Events</HnFooterGroupHeading>
          <ul>
            <li>
              <HnFooterLink href="#l">Music</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">Films</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">For children</HnFooterLink>
            </li>
          </ul>
        </HnFooterGroup>
        <HnFooterGroup>
          <HnFooterGroupHeading>About us</HnFooterGroupHeading>
          <ul>
            <li>
              <HnFooterLink href="#l">Opening hours</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">Contact</HnFooterLink>
            </li>
          </ul>
        </HnFooterGroup>
      </HnFooterNavigation>
      <HnFooterUtilities>
        <ul>
          <li>
            <HnFooterLink href="#chat" iconStart={<Info />}>
              Ask us
            </HnFooterLink>
          </li>
        </ul>
        <ul>
          <li>
            <HnFooterLink href="https://example.com" external>
              Pictures of the library
            </HnFooterLink>
          </li>
        </ul>
      </HnFooterUtilities>
      <HnFooterBase>
        <HnFooterLogo href="#home" aria-label="Hieno Library">
          <svg viewBox="0 0 96 56" aria-hidden="true">
            <path
              fill="currentColor"
              d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z"
            />
          </svg>
        </HnFooterLogo>
        <p>© Hieno Library</p>
        <ul>
          <li>
            <HnFooterLink href="#p">Accessibility</HnFooterLink>
          </li>
          <li>
            <HnFooterLink href="#p">Privacy</HnFooterLink>
          </li>
        </ul>
        <HnFooterBackToTop />
      </HnFooterBase>
    </HnFooter>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => (
    <HnFooter>
      <HnFooterTitle>Hieno Library</HnFooterTitle>
      <HnFooterNavigation>
        <HnFooterGroup>
          <HnFooterGroupHeading>Loans</HnFooterGroupHeading>
          <ul>
            <li>
              <HnFooterLink href="#l">Renew</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">Return</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">Reserve</HnFooterLink>
            </li>
          </ul>
        </HnFooterGroup>
        <HnFooterGroup>
          <HnFooterGroupHeading>Rooms</HnFooterGroupHeading>
          <ul>
            <li>
              <HnFooterLink href="#l">Book a room</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">Equipment</HnFooterLink>
            </li>
          </ul>
        </HnFooterGroup>
        <HnFooterGroup>
          <HnFooterGroupHeading>Events</HnFooterGroupHeading>
          <ul>
            <li>
              <HnFooterLink href="#l">Music</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">Films</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">For children</HnFooterLink>
            </li>
          </ul>
        </HnFooterGroup>
        <HnFooterGroup>
          <HnFooterGroupHeading>About us</HnFooterGroupHeading>
          <ul>
            <li>
              <HnFooterLink href="#l">Opening hours</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#l">Contact</HnFooterLink>
            </li>
          </ul>
        </HnFooterGroup>
      </HnFooterNavigation>
      <HnFooterUtilities>
        <ul>
          <li>
            <HnFooterLink href="#chat" iconStart={<Info />}>
              Ask us
            </HnFooterLink>
          </li>
        </ul>
        <ul>
          <li>
            <HnFooterLink href="https://example.com" external>
              Pictures of the library
            </HnFooterLink>
          </li>
        </ul>
      </HnFooterUtilities>
      <HnFooterBase>
        <HnFooterLogo href="#home" aria-label="Hieno Library">
          <svg viewBox="0 0 96 56" aria-hidden="true">
            <path
              fill="currentColor"
              d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z"
            />
          </svg>
        </HnFooterLogo>
        <p>© Hieno Library</p>
        <ul>
          <li>
            <HnFooterLink href="#p">Accessibility</HnFooterLink>
          </li>
          <li>
            <HnFooterLink href="#p">Privacy</HnFooterLink>
          </li>
        </ul>
        <HnFooterBackToTop />
      </HnFooterBase>
    </HnFooter>
  ),
}

export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '18rem' }}>
      <HnFooter>
        <HnFooterTitle>Hieno Library</HnFooterTitle>
        <HnFooterNavigation>
          <HnFooterGroup>
            <HnFooterGroupHeading>
              Donaudampfschifffahrtsgesellschaftskapitän
            </HnFooterGroupHeading>
            <ul>
              <li>
                <HnFooterLink href="#l">
                  What else to know about old words
                </HnFooterLink>
              </li>
            </ul>
          </HnFooterGroup>
        </HnFooterNavigation>
        <HnFooterUtilities>
          <ul>
            <li>
              <HnFooterLink href="#chat" iconStart={<Info />}>
                Ask us
              </HnFooterLink>
            </li>
          </ul>
          <ul>
            <li>
              <HnFooterLink href="https://example.com" external>
                Pictures of the library
              </HnFooterLink>
            </li>
          </ul>
        </HnFooterUtilities>
        <HnFooterBase>
          <HnFooterLogo href="#home" aria-label="Hieno Library">
            <svg viewBox="0 0 96 56" aria-hidden="true">
              <path
                fill="currentColor"
                d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z"
              />
            </svg>
          </HnFooterLogo>
          <p>© Hieno Library</p>
          <ul>
            <li>
              <HnFooterLink href="#p">Accessibility</HnFooterLink>
            </li>
            <li>
              <HnFooterLink href="#p">Privacy</HnFooterLink>
            </li>
          </ul>
          <HnFooterBackToTop />
        </HnFooterBase>
      </HnFooter>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('footer')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnFooter>
        <HnFooterTitle>مكتبة هيينو</HnFooterTitle>
        <HnFooterNavigation aria-label="التذييل">
          <HnFooterGroup>
            <HnFooterGroupHeading>الاستعارة</HnFooterGroupHeading>
            <ul>
              <li>
                <HnFooterLink href="#l">تجديد</HnFooterLink>
              </li>
              <li>
                <HnFooterLink href="#l">إرجاع</HnFooterLink>
              </li>
            </ul>
          </HnFooterGroup>
          <HnFooterGroup>
            <HnFooterGroupHeading>الغرف</HnFooterGroupHeading>
            <ul>
              <li>
                <HnFooterLink href="#l">احجز غرفة</HnFooterLink>
              </li>
            </ul>
          </HnFooterGroup>
        </HnFooterNavigation>
        <HnFooterUtilities>
          <ul>
            <li>
              <HnFooterLink href="#chat" iconStart={<Info />}>
                اسألنا
              </HnFooterLink>
            </li>
          </ul>
          <ul>
            <li>
              <HnFooterLink
                href="https://example.com"
                external
                texts={{ external: 'موقع آخر' }}
              >
                صور المكتبة
              </HnFooterLink>
            </li>
          </ul>
        </HnFooterUtilities>
        <HnFooterBase>
          <HnFooterLogo href="#home" aria-label="مكتبة هيينو">
            <svg viewBox="0 0 96 56" aria-hidden="true">
              <path
                fill="currentColor"
                d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z"
              />
            </svg>
          </HnFooterLogo>
          <p>© هيينو</p>
          <ul>
            <li>
              <HnFooterLink href="#p">الخصوصية</HnFooterLink>
            </li>
          </ul>
          <HnFooterBackToTop>إلى الأعلى</HnFooterBackToTop>
        </HnFooterBase>
      </HnFooter>
    </div>
  ),
}
