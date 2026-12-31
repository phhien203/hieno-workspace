import type { Meta, StoryObj } from '@storybook/react-vite'
import { File } from 'lucide-react'
import { expect, fn, userEvent, within } from 'storybook/test'
import { HnAvatar } from '@hieno/react/avatar'
import { HnButton } from '@hieno/react/button'
import {
  HnItem,
  HnItemActions,
  HnItemContent,
  HnItemGroup,
  HnItemHeading,
  HnItemMedia,
  HnItemText,
} from '@hieno/react/item'

const meta: Meta<typeof HnItem> = {
  title: 'Components/Item',
  component: HnItem,
  subcomponents: {
    HnItemGroup,
    HnItemMedia,
    HnItemContent,
    HnItemHeading,
    HnItemText,
    HnItemActions,
  },
  // item.mdx is the documentation page.
  tags: ['!autodocs'],
}

export default meta

type Story = StoryObj<typeof HnItem>

/** The media, the text and the buttons are in one row. */
export const Default: Story = {
  args: { border: true },
  render: (args) => (
    <HnItem {...args}>
      <HnItemMedia>
        <File />
      </HnItemMedia>
      <HnItemContent>
        <HnItemHeading render={<h3 />}>Application.pdf</HnItemHeading>
        <HnItemText>2 pages, 140 kB</HnItemText>
      </HnItemContent>
      <HnItemActions>
        <HnButton
          type="button"
          size="small"
          variant="secondary"
          aria-label="Delete Application.pdf"
        >
          Delete
        </HnButton>
      </HnItemActions>
    </HnItem>
  ),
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

/** `HnItemGroup` makes a list, with a line between the items. */
export const Group: Story = {
  render: () => (
    <HnItemGroup aria-label="Members">
      <HnItem render={<li />}>
        <HnItemMedia>
          <HnAvatar name="Ada Lovelace" aria-hidden="true" />
        </HnItemMedia>
        <HnItemContent>
          <HnItemHeading>Ada Lovelace</HnItemHeading>
          <HnItemText>Member since 2024</HnItemText>
        </HnItemContent>
        <HnItemActions>
          <HnButton
            type="button"
            size="small"
            variant="secondary"
            aria-label="Remove Ada Lovelace"
          >
            Remove
          </HnButton>
        </HnItemActions>
      </HnItem>
      <HnItem render={<li />}>
        <HnItemMedia>
          <HnAvatar name="Tove Jansson" aria-hidden="true" />
        </HnItemMedia>
        <HnItemContent>
          <HnItemHeading>Tove Jansson</HnItemHeading>
          <HnItemText>Member since 2026</HnItemText>
        </HnItemContent>
        <HnItemActions>
          <HnButton
            type="button"
            size="small"
            variant="secondary"
            aria-label="Remove Tove Jansson"
          >
            Remove
          </HnButton>
        </HnItemActions>
      </HnItem>
    </HnItemGroup>
  ),
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole('list', { name: 'Members' })
    const [first, second] = within(list).getAllByRole('listitem')
    await expect(first).toHaveStyle({ borderTopWidth: '0px' })
    await expect(second).toHaveStyle({ borderTopWidth: '1px' })
  },
}

/** With `render={<a />}`, all of the item is a link. */
export const Links: Story = {
  render: () => (
    <HnItemGroup aria-label="Services">
      <li>
        <HnItem render={<a href="#rooms" />}>
          <HnItemContent>
            <HnItemHeading>Book a room</HnItemHeading>
            <HnItemText render={<span />}>
              For groups of up to 12 people
            </HnItemText>
          </HnItemContent>
        </HnItem>
      </li>
      <li>
        <HnItem render={<a href="#tools" />}>
          <HnItemContent>
            <HnItemHeading>Borrow tools</HnItemHeading>
            <HnItemText render={<span />}>
              Drills, saws and sewing machines
            </HnItemText>
          </HnItemContent>
        </HnItem>
      </li>
    </HnItemGroup>
  ),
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
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnItem render={<a href="#rooms" />}>
      <HnItemContent>
        <HnItemHeading>Book a room</HnItemHeading>
        <HnItemText render={<span />}>For groups of up to 12 people</HnItemText>
      </HnItemContent>
    </HnItem>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => (
    <HnItem render={<a href="#rooms" />}>
      <HnItemContent>
        <HnItemHeading>Book a room</HnItemHeading>
        <HnItemText render={<span />}>For groups of up to 12 people</HnItemText>
      </HnItemContent>
    </HnItem>
  ),
}

/** Texts wrap, and the buttons move below them when there is no space. */
export const LongTexts: Story = {
  render: () => (
    <HnItem border style={{ inlineSize: '16rem' }}>
      <HnItemMedia>
        <File />
      </HnItemMedia>
      <HnItemContent>
        <HnItemHeading render={<h3 />}>
          Lebensmittelversicherungsgesellschaft.pdf
        </HnItemHeading>
        <HnItemText>The attachment to your application for support</HnItemText>
      </HnItemContent>
      <HnItemActions>
        <HnButton type="button" size="small" variant="secondary">
          Delete
        </HnButton>
      </HnItemActions>
    </HnItem>
  ),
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
  render: () => (
    <div dir="rtl" lang="ar">
      <HnItem border>
        <HnItemMedia>
          <File />
        </HnItemMedia>
        <HnItemContent>
          <HnItemHeading render={<h3 />}>طلب.pdf</HnItemHeading>
          <HnItemText>صفحتان</HnItemText>
        </HnItemContent>
        <HnItemActions>
          <HnButton type="button" size="small" variant="secondary">
            حذف
          </HnButton>
        </HnItemActions>
      </HnItem>
    </div>
  ),
}
