import { NgIcon, provideIcons } from '@ng-icons/core'
import { lucideSearch } from '@ng-icons/lucide'
import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, within } from 'storybook/test'
import { HnButton } from '@hieno/angular/button'
import { HnEmpty, HnEmptyActions, HnEmptyHeading, HnEmptyIcon } from './empty'

const meta: Meta<HnEmpty> = {
  title: 'Components/Empty',
  component: HnEmpty,
  subcomponents: { HnEmptyIcon, HnEmptyHeading, HnEmptyActions },
  // empty.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        HnButton,
        HnEmpty,
        HnEmptyActions,
        HnEmptyHeading,
        HnEmptyIcon,
        NgIcon,
      ],
      providers: [provideIcons({ lucideSearch })],
    }),
  ],
}

export default meta

type Story = StoryObj<HnEmpty>

/** What is missing, why, and what people can do. */
export const Default: Story = {
  args: { border: false },
  render: (args) => ({
    props: args,
    template: `<div hnEmpty [border]="border">
  <ng-icon hnEmptyIcon name="lucideSearch" />
  <h2 hnEmptyHeading>No books found</h2>
  <p>We have no book with this name. Check the spelling, or search by the name of the author.</p>
  <div hnEmptyActions>
    <button hnButton type="button">Search again</button>
    <button hnButton type="button" variant="secondary">Suggest a book</button>
  </div>
</div>`,
  }),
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
  render: () => ({
    template: `<div hnEmpty border>
  <h2 hnEmptyHeading>No loans</h2>
  <p>The books that you borrow appear here.</p>
</div>`,
  }),
}

/** Texts wrap, also a single long word. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div hnEmpty border style="inline-size: 14rem">
  <h2 hnEmptyHeading>Lebensmittelversicherungsgesellschaft not found</h2>
  <p>Donaudampfschifffahrtsgesellschaftskapitän</p>
  <div hnEmptyActions>
    <button hnButton type="button">Search in every library of the city</button>
  </div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const empty = canvasElement.querySelector('.hn-empty')
    await expect(empty?.scrollWidth).toBe(empty?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <div hnEmpty>
    <h2 hnEmptyHeading>لا توجد كتب</h2>
    <p>تحقق من الإملاء، أو ابحث باسم المؤلف.</p>
    <div hnEmptyActions>
      <button hnButton type="button">بحث جديد</button>
      <button hnButton type="button" variant="secondary">اقتراح كتاب</button>
    </div>
  </div>
</div>`,
  }),
}
