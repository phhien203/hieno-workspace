import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnChart, type HnChartSeries } from './chart'

const MONTHS = ['January', 'February', 'March', 'April']
const LOANS: HnChartSeries[] = [
  { label: 'Books', values: [420, 380, 510, 460] },
  { label: 'Films', values: [180, 210, 160, null] },
  { label: 'Games', values: [90, 120, 140, 170] },
]
const SIX: HnChartSeries[] = [
  'Books',
  'Films',
  'Games',
  'Music',
  'Tools',
  'Maps',
].map((label, index) => ({
  label,
  values: [90 - index * 12, 60 - index * 4, 30 + index * 9],
}))

const meta: Meta<HnChart> = {
  title: 'Components/Chart',
  component: HnChart,
  // chart.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnChart] })],
  parameters: { controls: { exclude: ['tableOpenChange', 'texts'] } },
  argTypes: { type: { control: 'inline-radio', options: ['bar', 'line'] } },
}

export default meta

type Story = StoryObj<HnChart>

/** Use the controls to try each input. */
export const Default: Story = {
  args: {
    label: 'Loans per month',
    type: 'bar',
    categories: MONTHS,
    series: LOANS,
    format: {},
    tableOpen: false,
  },
  render: (args) => ({
    props: args,
    template: `<hn-chart [label]="label" [type]="type" [categories]="categories" [series]="series" [format]="format" [(tableOpen)]="tableOpen" />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      canvas.getByRole('img', { name: 'Loans per month. Bar chart' }),
    ).toBeVisible()
    const table = canvas.getByRole('table', { name: 'Loans per month' })
    await expect(table.checkVisibility()).toBe(false)

    const button = canvas.getByRole('button', { name: 'Values in a table' })
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(table.checkVisibility()).toBe(true))
    await expect(
      within(table).getByRole('row', { name: 'April 460 No value 170' }),
    ).toBeVisible()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(table.checkVisibility()).toBe(false))
    button.blur()
  },
}

/** A line shows a change over time. It has a gap where a value is not known. */
export const Lines: Story = {
  render: () => ({
    props: {
      months: MONTHS,
      series: [
        { label: 'Helsinki', values: [-4, -5, null, 5] },
        { label: 'Oulu', values: [-10, -9, -4, 2] },
      ],
      format: { style: 'unit', unit: 'celsius' },
    },
    template: `<hn-chart label="Temperature" type="line" [categories]="months" [series]="series" [format]="format" />`,
  }),
}

/** Each bar has its own pattern, so nobody needs to tell the colours apart. */
export const SixSeriesOfBars: Story = {
  render: () => ({
    props: { categories: ['Children', 'Adults', 'Schools'], series: SIX },
    template: `<hn-chart label="Loans" [categories]="categories" [series]="series" />`,
  }),
}

/** Each line has points of its own shape. */
export const SixSeriesOfLines: Story = {
  render: () => ({
    props: { categories: ['Children', 'Adults', 'Schools'], series: SIX },
    template: `<hn-chart label="Loans" type="line" [categories]="categories" [series]="series" />`,
  }),
}

/** One series needs no legend. Negative values go down from zero. */
export const NegativeValues: Story = {
  render: () => ({
    props: {
      months: MONTHS,
      series: [{ label: 'Change', values: [0.12, -0.08, 0.05, -0.15] }],
      format: { style: 'percent' },
    },
    template: `<hn-chart label="Change in visitors" [categories]="months" [series]="series" [format]="format" />`,
  }),
}

export const TableOpen: Story = {
  render: () => ({
    props: { months: MONTHS, series: LOANS },
    template: `<hn-chart label="Loans per month" [tableOpen]="true" [categories]="months" [series]="series" />`,
  }),
}

/** The values of the category under the pointer are below the chart. */
export const Pointer: Story = {
  render: () => ({
    props: { months: MONTHS, series: LOANS },
    template: `<hn-chart label="Loans per month" [categories]="months" [series]="series" />`,
  }),
  play: async ({ canvasElement }) => {
    const band = canvasElement.querySelectorAll('.hn-chart-band')[1]
    band?.dispatchEvent(new PointerEvent('pointerenter'))
    await waitFor(() =>
      expect(canvasElement.querySelector('.hn-chart-values')).toHaveTextContent(
        'February Books 380 Films 210 Games 120',
      ),
    )
  },
}

/** The drawing scrolls when its categories do not fit. The numbers stay in place. */
export const ManyCategories: Story = {
  render: () => ({
    props: {
      weeks: Array.from({ length: 20 }, (_, index) => `${index + 1}`),
      series: [
        {
          label: 'Visitors',
          values: Array.from(
            { length: 20 },
            (_, index) => 40 + ((index * 7) % 30),
          ),
        },
      ],
    },
    template: `<div style="inline-size: 20rem">
  <hn-chart label="Visitors per week" [categories]="weeks" [series]="series" />
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const area = await within(canvasElement).findByRole('region', {
      name: 'Visitors per week',
    })
    await userEvent.tab()
    await expect(area).toHaveFocus()
    await expect(area).toHaveStyle({ outlineStyle: 'solid' })
    area.blur()
  },
}

export const RightToLeft: Story = {
  render: () => ({
    props: {
      months: ['يناير', 'فبراير', 'مارس'],
      series: [
        { label: 'كتب', values: [40, 60, 90] },
        { label: 'أفلام', values: [20, 30, 10] },
      ],
      texts: { table: 'القيم في جدول', bar: 'رسم بياني' },
    },
    template: `<div dir="rtl" lang="ar">
  <hn-chart label="إعارات" [categories]="months" [series]="series" [texts]="texts" />
</div>`,
  }),
  play: async ({ canvasElement }) => {
    // The first month is at the right, over its bars.
    const label = within(canvasElement).getByText('يناير', {
      selector: '.hn-chart-category',
    })
    const bar = canvasElement.querySelector('.hn-chart-bar') as Element
    const month = label.getBoundingClientRect()
    const box = bar.getBoundingClientRect()
    await expect(box.left).toBeGreaterThan(month.left)
    await expect(box.right).toBeLessThan(month.right)
  },
}
