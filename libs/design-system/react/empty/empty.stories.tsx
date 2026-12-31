import type { Meta, StoryObj } from '@storybook/react-vite'
import { Search } from 'lucide-react'
import { expect, userEvent, within } from 'storybook/test'
import { HnButton } from '@hieno/react/button'
import {
  HnEmpty,
  HnEmptyActions,
  HnEmptyHeading,
  HnEmptyIcon,
} from '@hieno/react/empty'

const meta: Meta<typeof HnEmpty> = {
  title: 'Components/Empty',
  component: HnEmpty,
  subcomponents: { HnEmptyIcon, HnEmptyHeading, HnEmptyActions },
  // empty.mdx is the documentation page.
  tags: ['!autodocs'],
}

export default meta

type Story = StoryObj<typeof HnEmpty>

/** What is missing, why, and what people can do. */
export const Default: Story = {
  args: { border: false },
  render: (args) => (
    <HnEmpty {...args}>
      <HnEmptyIcon>
        <Search />
      </HnEmptyIcon>
      <HnEmptyHeading>No books found</HnEmptyHeading>
      <p>
        We have no book with this name. Check the spelling, or search by the
        name of the author.
      </p>
      <HnEmptyActions>
        <HnButton type="button">Search again</HnButton>
        <HnButton type="button" variant="secondary">
          Suggest a book
        </HnButton>
      </HnEmptyActions>
    </HnEmpty>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'No books found' }),
    ).toBeVisible()
    await expect(canvas.queryByRole('img')).toBeNull()

    await userEvent.tab()
    const button = canvas.getByRole('button', { name: 'Search again' })
    await expect(button).toHaveFocus()
    button.blur()
  },
}

/** A line shows the area that the content will fill. */
export const Border: Story = {
  render: () => (
    <HnEmpty border>
      <HnEmptyHeading>No loans</HnEmptyHeading>
      <p>The books that you borrow appear here.</p>
    </HnEmpty>
  ),
}

/** Texts wrap, also a single long word. */
export const LongTexts: Story = {
  render: () => (
    <HnEmpty border style={{ inlineSize: '14rem' }}>
      <HnEmptyHeading>
        Lebensmittelversicherungsgesellschaft not found
      </HnEmptyHeading>
      <p>Donaudampfschifffahrtsgesellschaftskapitän</p>
      <HnEmptyActions>
        <HnButton type="button">Search in every library of the city</HnButton>
      </HnEmptyActions>
    </HnEmpty>
  ),
  play: async ({ canvasElement }) => {
    const empty = canvasElement.querySelector('.hn-empty')
    await expect(empty?.scrollWidth).toBe(empty?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnEmpty>
        <HnEmptyHeading>لا توجد كتب</HnEmptyHeading>
        <p>تحقق من الإملاء، أو ابحث باسم المؤلف.</p>
        <HnEmptyActions>
          <HnButton type="button">بحث جديد</HnButton>
          <HnButton type="button" variant="secondary">
            اقتراح كتاب
          </HnButton>
        </HnEmptyActions>
      </HnEmpty>
    </div>
  ),
}
