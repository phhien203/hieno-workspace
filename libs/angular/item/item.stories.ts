import { NgIcon, provideIcons } from '@ng-icons/core'
import { lucideFile } from '@ng-icons/lucide'
import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { HnAvatar } from '@hieno/angular/avatar'
import { HnButton } from '@hieno/angular/button'
import {
  HnItem,
  HnItemActions,
  HnItemGroup,
  HnItemHeading,
  HnItemMedia,
  HnItemText,
} from './item'

const meta: Meta<HnItem> = {
  title: 'Components/Item',
  component: HnItem,
  subcomponents: {
    HnItemGroup,
    HnItemMedia,
    HnItemHeading,
    HnItemText,
    HnItemActions,
  },
  // item.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        HnAvatar,
        HnButton,
        HnItem,
        HnItemActions,
        HnItemGroup,
        HnItemHeading,
        HnItemMedia,
        HnItemText,
        NgIcon,
      ],
      providers: [provideIcons({ lucideFile })],
    }),
  ],
}

export default meta

type Story = StoryObj<HnItem>

/** The media, the text and the buttons are in one row. */
export const Default: Story = {
  args: { border: true },
  render: (args) => ({
    props: args,
    template: `<div hnItem [border]="border">
  <ng-icon hnItemMedia name="lucideFile" aria-hidden="true" />
  <h3 hnItemHeading>Application.pdf</h3>
  <p hnItemText>2 pages, 140 kB</p>
  <div hnItemActions>
    <button hnButton type="button" size="small" variant="secondary" aria-label="Delete Application.pdf">Delete</button>
  </div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const heading = canvas.getByRole('heading', { name: 'Application.pdf' })
    const button = canvas.getByRole('button')
    await expect(button.getBoundingClientRect().left).toBeGreaterThan(
      heading.getBoundingClientRect().right,
    )
    await userEvent.tab()
    await expect(button).toHaveFocus()
    button.blur()
  },
}

/** `hnItemGroup` makes a list, with a line between the items. */
export const Group: Story = {
  render: () => ({
    template: `<ul hnItemGroup aria-label="Members">
  <li hnItem>
    <hn-avatar hnItemMedia name="Ada Lovelace" aria-hidden="true" />
    <span hnItemHeading>Ada Lovelace</span>
    <p hnItemText>Member since 2024</p>
    <div hnItemActions>
      <button hnButton type="button" size="small" variant="secondary" aria-label="Remove Ada Lovelace">Remove</button>
    </div>
  </li>
  <li hnItem>
    <hn-avatar hnItemMedia name="Tove Jansson" aria-hidden="true" />
    <span hnItemHeading>Tove Jansson</span>
    <p hnItemText>Member since 2026</p>
    <div hnItemActions>
      <button hnButton type="button" size="small" variant="secondary" aria-label="Remove Tove Jansson">Remove</button>
    </div>
  </li>
</ul>`,
  }),
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole('list', { name: 'Members' })
    const [first, second] = within(list).getAllByRole('listitem')
    await expect(first).toHaveStyle({ borderTopWidth: '0px' })
    await expect(second).toHaveStyle({ borderTopWidth: '1px' })
  },
}

/** On an `<a>`, all of the item is a link. */
export const Links: Story = {
  render: () => ({
    template: `<ul hnItemGroup aria-label="Services">
  <li>
    <a hnItem href="#rooms">
      <span hnItemHeading>Book a room</span>
      <span hnItemText>For groups of up to 12 people</span>
    </a>
  </li>
  <li>
    <a hnItem href="#tools">
      <span hnItemHeading>Borrow tools</span>
      <span hnItemText>Drills, saws and sewing machines</span>
    </a>
  </li>
</ul>`,
  }),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', {
      name: 'Book a room For groups of up to 12 people',
    })
    const followed = fn((event: Event) => event.preventDefault())
    link.addEventListener('click', followed)

    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(link).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    await expect(followed).toHaveBeenCalledTimes(1)
    link.blur()
  },
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<a hnItem href="#rooms">
  <span hnItemHeading>Book a room</span>
  <span hnItemText>For groups of up to 12 people</span>
</a>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focusVisible: true } },
  render: () => ({
    template: `<a hnItem href="#rooms">
  <span hnItemHeading>Book a room</span>
  <span hnItemText>For groups of up to 12 people</span>
</a>`,
  }),
}

/** Texts wrap, and the buttons move below them when there is no space. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div hnItem border style="inline-size: 16rem">
  <ng-icon hnItemMedia name="lucideFile" aria-hidden="true" />
  <h3 hnItemHeading>Lebensmittelversicherungsgesellschaft.pdf</h3>
  <p hnItemText>The attachment to your application for support</p>
  <div hnItemActions>
    <button hnButton type="button" size="small" variant="secondary">Delete</button>
  </div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const item = canvasElement.querySelector('.hn-item')
    await expect(item?.scrollWidth).toBe(item?.clientWidth)
    const text = canvasElement.querySelector('.hn-item-content')
    const actions = canvasElement.querySelector('.hn-item-actions')
    await expect(actions?.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      text?.getBoundingClientRect().bottom ?? Infinity,
    )
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <div hnItem border>
    <ng-icon hnItemMedia name="lucideFile" aria-hidden="true" />
    <h3 hnItemHeading>طلب.pdf</h3>
    <p hnItemText>صفحتان</p>
    <div hnItemActions>
      <button hnButton type="button" size="small" variant="secondary">حذف</button>
    </div>
  </div>
</div>`,
  }),
}
