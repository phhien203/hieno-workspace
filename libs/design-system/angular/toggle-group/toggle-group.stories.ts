import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, within } from 'storybook/test'
import { HnToggle } from '@hieno/angular/toggle'
import { HnToggleGroup, HnToggleGroupItem } from './toggle-group'

const meta: Meta<HnToggleGroup> = {
  title: 'Components/Toggle Group',
  component: HnToggleGroup,
  subcomponents: { HnToggleGroupItem },
  // toggle-group.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({ imports: [HnToggle, HnToggleGroup, HnToggleGroupItem] }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnToggleGroup>

/** At most one toggle is pressed. */
export const Default: Story = {
  render: () => ({
    props: { value: ['month'] },
    template: `<div hnToggleGroup required aria-label="Calendar view" [(value)]="value">
  <button hnToggle hnToggleGroupItem="day" type="button">Day</button>
  <button hnToggle hnToggleGroupItem="week" type="button">Week</button>
  <button hnToggle hnToggleGroupItem="month" type="button">Month</button>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const group = within(
      within(canvasElement).getByRole('group', { name: 'Calendar view' }),
    )
    const day = group.getByRole('button', { name: 'Day' })
    const month = group.getByRole('button', { name: 'Month' })
    await expect(month).toHaveAttribute('aria-pressed', 'true')

    await userEvent.tab()
    await expect(day).toHaveFocus()
    await expect(day).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard(' ')
    await expect(day).toHaveAttribute('aria-pressed', 'true')
    await expect(month).toHaveAttribute('aria-pressed', 'false')

    // One choice is required.
    await userEvent.keyboard(' ')
    await expect(day).toHaveAttribute('aria-pressed', 'true')
    await userEvent.tab()
    await userEvent.tab()
    await expect(month).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(month).toHaveAttribute('aria-pressed', 'true')
    month.blur()
  },
}

/** With `multiple`, people can press several. */
export const Multiple: Story = {
  render: () => ({
    props: { value: ['bold', 'italic'] },
    template: `<div hnToggleGroup multiple aria-label="Text style" [(value)]="value">
  <button hnToggle hnToggleGroupItem="bold" type="button">Bold</button>
  <button hnToggle hnToggleGroupItem="italic" type="button">Italic</button>
  <button hnToggle hnToggleGroupItem="underline" type="button">Underline</button>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const toggles = within(canvasElement).getAllByRole('button')
    await expect(toggles.map((toggle) => toggle.ariaPressed)).toEqual([
      'true',
      'true',
      'false',
    ])
  },
}

export const Disabled: Story = {
  render: () => ({
    template: `<div hnToggleGroup disabled aria-label="Calendar view" [value]="['day']">
  <button hnToggle hnToggleGroupItem="day" type="button">Day</button>
  <button hnToggle hnToggleGroupItem="week" type="button">Week</button>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    for (const toggle of within(canvasElement).getAllByRole('button')) {
      await expect(toggle).toBeDisabled()
    }
  },
}

/** The toggles go to the next line. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 16rem">
  <div hnToggleGroup aria-label="What you see" [value]="['near']">
    <button hnToggle hnToggleGroupItem="near" type="button">Libraries near you</button>
    <button hnToggle hnToggleGroupItem="open" type="button">Libraries that are open now</button>
  </div>
</div>`,
  }),
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <div hnToggleGroup aria-label="عرض التقويم" [value]="['day']">
    <button hnToggle hnToggleGroupItem="day" type="button">يوم</button>
    <button hnToggle hnToggleGroupItem="week" type="button">أسبوع</button>
  </div>
</div>`,
  }),
}
