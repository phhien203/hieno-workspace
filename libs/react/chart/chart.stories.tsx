import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnChart, type HnChartSeries } from '@hieno/react/chart'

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

const meta: Meta<typeof HnChart> = {
  title: 'Components/Chart',
  component: HnChart,
  // chart.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { exclude: ['onTableOpenChange', 'texts'] } },
  argTypes: { type: { control: 'inline-radio', options: ['bar', 'line'] } },
}

export default meta

type Story = StoryObj<typeof HnChart>

/** Use the controls to try each prop. */
export const Default: Story = {
  args: {
    label: 'Loans per month',
    type: 'bar',
    categories: MONTHS,
    series: LOANS,
    format: {},
    defaultTableOpen: false,
  },
  render: (args) => <HnChart {...args} />,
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
  render: () => (
    <HnChart
      label="Temperature"
      type="line"
      categories={MONTHS}
      series={[
        { label: 'Helsinki', values: [-4, -5, null, 5] },
        { label: 'Oulu', values: [-10, -9, -4, 2] },
      ]}
      format={{ style: 'unit', unit: 'celsius' }}
    />
  ),
}

/** Each bar has its own pattern, so nobody needs to tell the colours apart. */
export const SixSeriesOfBars: Story = {
  render: () => (
    <HnChart
      label="Loans"
      categories={['Children', 'Adults', 'Schools']}
      series={SIX}
    />
  ),
}

/** Each line has points of its own shape. */
export const SixSeriesOfLines: Story = {
  render: () => (
    <HnChart
      label="Loans"
      type="line"
      categories={['Children', 'Adults', 'Schools']}
      series={SIX}
    />
  ),
}

/** One series needs no legend. Negative values go down from zero. */
export const NegativeValues: Story = {
  render: () => (
    <HnChart
      label="Change in visitors"
      categories={MONTHS}
      series={[{ label: 'Change', values: [0.12, -0.08, 0.05, -0.15] }]}
      format={{ style: 'percent' }}
    />
  ),
}

export const TableOpen: Story = {
  render: () => (
    <HnChart
      label="Loans per month"
      defaultTableOpen
      categories={MONTHS}
      series={LOANS}
    />
  ),
}

/** The values of the category under the pointer are below the chart. */
export const Pointer: Story = {
  render: () => (
    <HnChart label="Loans per month" categories={MONTHS} series={LOANS} />
  ),
  play: async ({ canvasElement }) => {
    const band = canvasElement.querySelectorAll('.hn-chart-band')[1]
    await userEvent.hover(band as Element)
    await waitFor(() =>
      expect(canvasElement.querySelector('.hn-chart-values')).toHaveTextContent(
        'February Books 380 Films 210 Games 120',
      ),
    )
  },
}

/** The drawing scrolls when its categories do not fit. The numbers stay in place. */
export const ManyCategories: Story = {
  render: () => (
    <div style={{ inlineSize: '20rem' }}>
      <HnChart
        label="Visitors per week"
        categories={Array.from({ length: 20 }, (_, index) => `${index + 1}`)}
        series={[
          {
            label: 'Visitors',
            values: Array.from(
              { length: 20 },
              (_, index) => 40 + ((index * 7) % 30),
            ),
          },
        ]}
      />
    </div>
  ),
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
  render: () => (
    <div dir="rtl" lang="ar">
      <HnChart
        label="إعارات"
        categories={['يناير', 'فبراير', 'مارس']}
        series={[
          { label: 'كتب', values: [40, 60, 90] },
          { label: 'أفلام', values: [20, 30, 10] },
        ]}
        texts={{ table: 'القيم في جدول', bar: 'رسم بياني' }}
      />
    </div>
  ),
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
