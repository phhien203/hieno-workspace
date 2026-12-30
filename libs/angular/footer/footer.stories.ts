import { NgIcon, provideIcons } from '@ng-icons/core'
import { lucideInfo } from '@ng-icons/lucide'
import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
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
} from './footer'

const meta: Meta<HnFooter> = {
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
  decorators: [
    moduleMetadata({
      imports: [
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
        NgIcon,
      ],
      providers: [provideIcons({ lucideInfo })],
    }),
  ],
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
}

export default meta

type Story = StoryObj<HnFooter>

export const Default: Story = {
  render: () => ({
    template: `<footer hnFooter>
  <h2 hnFooterTitle>Hieno Library</h2>
  <nav hnFooterNavigation>
    <div hnFooterGroup>
      <h3 hnFooterGroupHeading>Loans</h3>
      <ul>
        <li><a hnFooterLink href="#l">Renew</a></li>
        <li><a hnFooterLink href="#l">Return</a></li>
        <li><a hnFooterLink href="#l">Reserve</a></li>
      </ul>
    </div>
    <div hnFooterGroup>
      <h3 hnFooterGroupHeading>Rooms</h3>
      <ul>
        <li><a hnFooterLink href="#l">Book a room</a></li>
        <li><a hnFooterLink href="#l">Equipment</a></li>
      </ul>
    </div>
    <div hnFooterGroup>
      <h3 hnFooterGroupHeading>Events</h3>
      <ul>
        <li><a hnFooterLink href="#l">Music</a></li>
        <li><a hnFooterLink href="#l">Films</a></li>
        <li><a hnFooterLink href="#l">For children</a></li>
      </ul>
    </div>
    <div hnFooterGroup>
      <h3 hnFooterGroupHeading>About us</h3>
      <ul>
        <li><a hnFooterLink href="#l">Opening hours</a></li>
        <li><a hnFooterLink href="#l">Contact</a></li>
      </ul>
    </div>
  </nav>
  <div hnFooterUtilities>
    <ul>
      <li><a hnFooterLink href="#chat"><ng-icon hnIconStart name="lucideInfo" />Ask us</a></li>
    </ul>
    <ul>
      <li><a hnFooterLink href="https://example.com" external>Pictures of the library</a></li>
    </ul>
  </div>
  <div hnFooterBase>
    <a hnFooterLogo href="#home" aria-label="Hieno Library">
      <svg viewBox="0 0 96 56" aria-hidden="true"><path fill="currentColor" d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z" /></svg>
    </a>
    <p>© Hieno Library</p>
    <ul>
      <li><a hnFooterLink href="#p">Accessibility</a></li>
      <li><a hnFooterLink href="#p">Privacy</a></li>
    </ul>
    <button hnFooterBackToTop type="button"></button>
  </div>
</footer>`,
  }),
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
  render: () => ({
    template: `<footer hnFooter>
  <h2 hnFooterTitle>Hieno Library</h2>
  <nav hnFooterNavigation>
    <ul>
      <li><a hnFooterLink href="#l">Loans</a></li>
      <li><a hnFooterLink href="#l">Rooms</a></li>
      <li><a hnFooterLink href="#l">Events</a></li>
      <li><a hnFooterLink href="#l">Music</a></li>
      <li><a hnFooterLink href="#l">Films</a></li>
      <li><a hnFooterLink href="#l">Opening hours</a></li>
    </ul>
  </nav>
</footer>`,
  }),
}

export const Minimal: Story = {
  render: () => ({
    template: `<footer hnFooter>
  <div hnFooterBase>
    <p>© Hieno Library</p>
    <ul><li><a hnFooterLink href="#privacy">Privacy</a></li></ul>
  </div>
</footer>`,
  }),
}

export const Colours: Story = {
  render: () => ({
    template: `<footer hnFooter style="--hn-footer-background: var(--hn-color-action); --hn-footer-color: var(--hn-color-on-action); --hn-footer-divider-color: currentcolor">
  <h2 hnFooterTitle>Hieno Library</h2>
  <nav hnFooterNavigation>
    <div hnFooterGroup>
      <h3 hnFooterGroupHeading>Loans</h3>
      <ul>
        <li><a hnFooterLink href="#l">Renew</a></li>
        <li><a hnFooterLink href="#l">Return</a></li>
        <li><a hnFooterLink href="#l">Reserve</a></li>
      </ul>
    </div>
    <div hnFooterGroup>
      <h3 hnFooterGroupHeading>Rooms</h3>
      <ul>
        <li><a hnFooterLink href="#l">Book a room</a></li>
        <li><a hnFooterLink href="#l">Equipment</a></li>
      </ul>
    </div>
    <div hnFooterGroup>
      <h3 hnFooterGroupHeading>Events</h3>
      <ul>
        <li><a hnFooterLink href="#l">Music</a></li>
        <li><a hnFooterLink href="#l">Films</a></li>
        <li><a hnFooterLink href="#l">For children</a></li>
      </ul>
    </div>
    <div hnFooterGroup>
      <h3 hnFooterGroupHeading>About us</h3>
      <ul>
        <li><a hnFooterLink href="#l">Opening hours</a></li>
        <li><a hnFooterLink href="#l">Contact</a></li>
      </ul>
    </div>
  </nav>
  <div hnFooterUtilities>
    <ul>
      <li><a hnFooterLink href="#chat"><ng-icon hnIconStart name="lucideInfo" />Ask us</a></li>
    </ul>
    <ul>
      <li><a hnFooterLink href="https://example.com" external>Pictures of the library</a></li>
    </ul>
  </div>
  <div hnFooterBase>
    <a hnFooterLogo href="#home" aria-label="Hieno Library">
      <svg viewBox="0 0 96 56" aria-hidden="true"><path fill="currentColor" d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z" /></svg>
    </a>
    <p>© Hieno Library</p>
    <ul>
      <li><a hnFooterLink href="#p">Accessibility</a></li>
      <li><a hnFooterLink href="#p">Privacy</a></li>
    </ul>
    <button hnFooterBackToTop type="button"></button>
  </div>
</footer>`,
  }),
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<footer hnFooter>
  <h2 hnFooterTitle>Hieno Library</h2>
  <nav hnFooterNavigation>
    <div hnFooterGroup>
      <h3 hnFooterGroupHeading>Loans</h3>
      <ul>
        <li><a hnFooterLink href="#l">Renew</a></li>
        <li><a hnFooterLink href="#l">Return</a></li>
        <li><a hnFooterLink href="#l">Reserve</a></li>
      </ul>
    </div>
    <div hnFooterGroup>
      <h3 hnFooterGroupHeading>Rooms</h3>
      <ul>
        <li><a hnFooterLink href="#l">Book a room</a></li>
        <li><a hnFooterLink href="#l">Equipment</a></li>
      </ul>
    </div>
    <div hnFooterGroup>
      <h3 hnFooterGroupHeading>Events</h3>
      <ul>
        <li><a hnFooterLink href="#l">Music</a></li>
        <li><a hnFooterLink href="#l">Films</a></li>
        <li><a hnFooterLink href="#l">For children</a></li>
      </ul>
    </div>
    <div hnFooterGroup>
      <h3 hnFooterGroupHeading>About us</h3>
      <ul>
        <li><a hnFooterLink href="#l">Opening hours</a></li>
        <li><a hnFooterLink href="#l">Contact</a></li>
      </ul>
    </div>
  </nav>
  <div hnFooterUtilities>
    <ul>
      <li><a hnFooterLink href="#chat"><ng-icon hnIconStart name="lucideInfo" />Ask us</a></li>
    </ul>
    <ul>
      <li><a hnFooterLink href="https://example.com" external>Pictures of the library</a></li>
    </ul>
  </div>
  <div hnFooterBase>
    <a hnFooterLogo href="#home" aria-label="Hieno Library">
      <svg viewBox="0 0 96 56" aria-hidden="true"><path fill="currentColor" d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z" /></svg>
    </a>
    <p>© Hieno Library</p>
    <ul>
      <li><a hnFooterLink href="#p">Accessibility</a></li>
      <li><a hnFooterLink href="#p">Privacy</a></li>
    </ul>
    <button hnFooterBackToTop type="button"></button>
  </div>
</footer>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focusVisible: true } },
  render: () => ({
    template: `<footer hnFooter>
  <h2 hnFooterTitle>Hieno Library</h2>
  <nav hnFooterNavigation>
    <div hnFooterGroup>
      <h3 hnFooterGroupHeading>Loans</h3>
      <ul>
        <li><a hnFooterLink href="#l">Renew</a></li>
        <li><a hnFooterLink href="#l">Return</a></li>
        <li><a hnFooterLink href="#l">Reserve</a></li>
      </ul>
    </div>
    <div hnFooterGroup>
      <h3 hnFooterGroupHeading>Rooms</h3>
      <ul>
        <li><a hnFooterLink href="#l">Book a room</a></li>
        <li><a hnFooterLink href="#l">Equipment</a></li>
      </ul>
    </div>
    <div hnFooterGroup>
      <h3 hnFooterGroupHeading>Events</h3>
      <ul>
        <li><a hnFooterLink href="#l">Music</a></li>
        <li><a hnFooterLink href="#l">Films</a></li>
        <li><a hnFooterLink href="#l">For children</a></li>
      </ul>
    </div>
    <div hnFooterGroup>
      <h3 hnFooterGroupHeading>About us</h3>
      <ul>
        <li><a hnFooterLink href="#l">Opening hours</a></li>
        <li><a hnFooterLink href="#l">Contact</a></li>
      </ul>
    </div>
  </nav>
  <div hnFooterUtilities>
    <ul>
      <li><a hnFooterLink href="#chat"><ng-icon hnIconStart name="lucideInfo" />Ask us</a></li>
    </ul>
    <ul>
      <li><a hnFooterLink href="https://example.com" external>Pictures of the library</a></li>
    </ul>
  </div>
  <div hnFooterBase>
    <a hnFooterLogo href="#home" aria-label="Hieno Library">
      <svg viewBox="0 0 96 56" aria-hidden="true"><path fill="currentColor" d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z" /></svg>
    </a>
    <p>© Hieno Library</p>
    <ul>
      <li><a hnFooterLink href="#p">Accessibility</a></li>
      <li><a hnFooterLink href="#p">Privacy</a></li>
    </ul>
    <button hnFooterBackToTop type="button"></button>
  </div>
</footer>`,
  }),
}

export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 18rem"><footer hnFooter>
  <h2 hnFooterTitle>Hieno Library</h2>
  <nav hnFooterNavigation>
    <div hnFooterGroup>
      <h3 hnFooterGroupHeading>Donaudampfschifffahrtsgesellschaftskapitän</h3>
      <ul>
        <li><a hnFooterLink href="#l">What else to know about old words</a></li>
      </ul>
    </div>
  </nav>
  <div hnFooterUtilities>
    <ul>
      <li><a hnFooterLink href="#chat"><ng-icon hnIconStart name="lucideInfo" />Ask us</a></li>
    </ul>
    <ul>
      <li><a hnFooterLink href="https://example.com" external>Pictures of the library</a></li>
    </ul>
  </div>
  <div hnFooterBase>
    <a hnFooterLogo href="#home" aria-label="Hieno Library">
      <svg viewBox="0 0 96 56" aria-hidden="true"><path fill="currentColor" d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z" /></svg>
    </a>
    <p>© Hieno Library</p>
    <ul>
      <li><a hnFooterLink href="#p">Accessibility</a></li>
      <li><a hnFooterLink href="#p">Privacy</a></li>
    </ul>
    <button hnFooterBackToTop type="button"></button>
  </div>
</footer></div>`,
  }),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('footer')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar"><footer hnFooter>
  <h2 hnFooterTitle>مكتبة هيينو</h2>
  <nav hnFooterNavigation aria-label="التذييل">
    <div hnFooterGroup>
      <h3 hnFooterGroupHeading>الاستعارة</h3>
      <ul>
        <li><a hnFooterLink href="#l">تجديد</a></li>
        <li><a hnFooterLink href="#l">إرجاع</a></li>
      </ul>
    </div>
    <div hnFooterGroup>
      <h3 hnFooterGroupHeading>الغرف</h3>
      <ul>
        <li><a hnFooterLink href="#l">احجز غرفة</a></li>
      </ul>
    </div>
  </nav>
  <div hnFooterUtilities>
    <ul>
      <li><a hnFooterLink href="#chat"><ng-icon hnIconStart name="lucideInfo" />اسألنا</a></li>
    </ul>
    <ul>
      <li><a hnFooterLink href="https://example.com" external [texts]="{ external: 'موقع آخر' }">صور المكتبة</a></li>
    </ul>
  </div>
  <div hnFooterBase>
    <a hnFooterLogo href="#home" aria-label="مكتبة هيينو">
      <svg viewBox="0 0 96 56" aria-hidden="true"><path fill="currentColor" d="M0 0h24v20h24V0h24v56H48V36H24v20H0zM80 0h16v56H80z" /></svg>
    </a>
    <p>© هيينو</p>
    <ul>
      <li><a hnFooterLink href="#p">الخصوصية</a></li>
    </ul>
    <button hnFooterBackToTop type="button">إلى الأعلى</button>
  </div>
</footer></div>`,
  }),
}
