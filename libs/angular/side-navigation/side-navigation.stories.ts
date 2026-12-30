import { NgIcon, provideIcons } from '@ng-icons/core'
import { lucideFile, lucideGlobe, lucideInfo } from '@ng-icons/lucide'
import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, within } from 'storybook/test'
import {
  HnSideNavigation,
  HnSideNavigationGroup,
  HnSideNavigationLink,
} from './side-navigation'

const meta: Meta<HnSideNavigation> = {
  title: 'Components/Side Navigation',
  component: HnSideNavigation,
  subcomponents: { HnSideNavigationGroup, HnSideNavigationLink },
  // side-navigation.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        HnSideNavigation,
        HnSideNavigationGroup,
        HnSideNavigationLink,
        NgIcon,
      ],
      providers: [provideIcons({ lucideFile, lucideGlobe, lucideInfo })],
    }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnSideNavigation>

export const Default: Story = {
  render: () => ({
    template: `<div style="inline-size: 18rem">
<hn-side-navigation label="Library">
  <ul>
    <li><a hnSideNavigationLink href="#start"><ng-icon hnIconStart name="lucideInfo" />About us</a></li>
    <li>
      <hn-side-navigation-group label="Loans" [open]="true">
        <ng-icon hnIconStart name="lucideFile" />
        <ul>
          <li><a hnSideNavigationLink href="#renew" aria-current="page">Renew</a></li>
          <li><a hnSideNavigationLink href="#return">Return</a></li>
        </ul>
      </hn-side-navigation-group>
    </li>
    <li><a hnSideNavigationLink href="https://example.com" external><ng-icon hnIconStart name="lucideGlobe" />City of Oulu</a></li>
  </ul>
</hn-side-navigation>
</div>`,
  }),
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
  render: () => ({
    template: `<div style="inline-size: 18rem">
<hn-side-navigation label="Library">
  <ul>
    <li><a hnSideNavigationLink href="#start"><ng-icon hnIconStart name="lucideInfo" />About us</a></li>
    <li>
      <hn-side-navigation-group label="Loans">
        <ng-icon hnIconStart name="lucideFile" />
        <ul>
          <li><a hnSideNavigationLink href="#renew" aria-current="page">Renew</a></li>
          <li><a hnSideNavigationLink href="#return">Return</a></li>
        </ul>
      </hn-side-navigation-group>
    </li>
    <li><a hnSideNavigationLink href="https://example.com" external><ng-icon hnIconStart name="lucideGlobe" />City of Oulu</a></li>
  </ul>
</hn-side-navigation>
</div>`,
  }),
}

/** There is a line between two lists. */
export const SeveralLists: Story = {
  render: () => ({
    template: `<div style="inline-size: 18rem">
<hn-side-navigation label="Library">
  <ul>
    <li><a hnSideNavigationLink href="#loans" aria-current="page">Loans</a></li>
    <li><a hnSideNavigationLink href="#rooms">Rooms</a></li>
  </ul>
  <ul>
    <li><a hnSideNavigationLink href="#contact">Contact</a></li>
  </ul>
</hn-side-navigation>
</div>`,
  }),
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<div style="inline-size: 18rem">
<hn-side-navigation label="Library">
  <ul>
    <li><a hnSideNavigationLink href="#start"><ng-icon hnIconStart name="lucideInfo" />About us</a></li>
    <li>
      <hn-side-navigation-group label="Loans" [open]="true">
        <ng-icon hnIconStart name="lucideFile" />
        <ul>
          <li><a hnSideNavigationLink href="#renew" aria-current="page">Renew</a></li>
          <li><a hnSideNavigationLink href="#return">Return</a></li>
        </ul>
      </hn-side-navigation-group>
    </li>
    <li><a hnSideNavigationLink href="https://example.com" external><ng-icon hnIconStart name="lucideGlobe" />City of Oulu</a></li>
  </ul>
</hn-side-navigation>
</div>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focusVisible: true } },
  render: () => ({
    template: `<div style="inline-size: 18rem">
<hn-side-navigation label="Library">
  <ul>
    <li><a hnSideNavigationLink href="#start"><ng-icon hnIconStart name="lucideInfo" />About us</a></li>
    <li>
      <hn-side-navigation-group label="Loans" [open]="true">
        <ng-icon hnIconStart name="lucideFile" />
        <ul>
          <li><a hnSideNavigationLink href="#renew" aria-current="page">Renew</a></li>
          <li><a hnSideNavigationLink href="#return">Return</a></li>
        </ul>
      </hn-side-navigation-group>
    </li>
    <li><a hnSideNavigationLink href="https://example.com" external><ng-icon hnIconStart name="lucideGlobe" />City of Oulu</a></li>
  </ul>
</hn-side-navigation>
</div>`,
  }),
}

export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 14rem">
<hn-side-navigation label="Library">
  <ul>
    <li><a hnSideNavigationLink href="#start"><ng-icon hnIconStart name="lucideInfo" />What else to know about old words</a></li>
    <li>
      <hn-side-navigation-group label="Loans" [open]="true">
        <ng-icon hnIconStart name="lucideFile" />
        <ul>
          <li><a hnSideNavigationLink href="#renew" aria-current="page">Renew</a></li>
          <li><a hnSideNavigationLink href="#return">Donaudampfschifffahrtsgesellschaftskapitän</a></li>
        </ul>
      </hn-side-navigation-group>
    </li>
    <li><a hnSideNavigationLink href="https://example.com" external><ng-icon hnIconStart name="lucideGlobe" />City of Oulu</a></li>
  </ul>
</hn-side-navigation>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('nav')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar" style="inline-size: 18rem">
<hn-side-navigation label="المكتبة">
  <ul>
    <li><a hnSideNavigationLink href="#start"><ng-icon hnIconStart name="lucideInfo" />من نحن</a></li>
    <li>
      <hn-side-navigation-group label="الاستعارة" [open]="true">
        <ng-icon hnIconStart name="lucideFile" />
        <ul>
          <li><a hnSideNavigationLink href="#renew" aria-current="page">تجديد</a></li>
          <li><a hnSideNavigationLink href="#return">إرجاع</a></li>
        </ul>
      </hn-side-navigation-group>
    </li>
    <li><a hnSideNavigationLink href="https://example.com" external [texts]="{ external: 'موقع آخر' }"><ng-icon hnIconStart name="lucideGlobe" />مدينة أولو</a></li>
  </ul>
</hn-side-navigation>
</div>`,
  }),
}
