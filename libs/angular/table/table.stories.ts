import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { example } from '../.storybook/example'
import { LibraryTable } from './examples/library-table'
import libraryTableSource from './examples/library-table.ts?raw'
import {
  HnTable,
  HnTableCaption,
  HnTableSelect,
  HnTableSelectAll,
  HnTableSortHeader,
} from './table'

const meta: Meta<HnTable> = {
  title: 'Components/Table',
  component: HnTable,
  subcomponents: {
    HnTableCaption,
    HnTableSortHeader,
    HnTableSelectAll,
    HnTableSelect,
  },
  // table.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        HnTable,
        HnTableCaption,
        HnTableSelect,
        HnTableSelectAll,
        HnTableSortHeader,
      ],
    }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnTable>

export const Default: Story = {
  render: () => ({
    template: `<hn-table>
  <table>
    <caption hnTableCaption>Visits last month</caption>
    <thead>
      <tr><th scope="col">Library</th><th scope="col">Address</th><th scope="col" data-align="end">Visits</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row">Central Library</th><td>Market Square 1</td><td data-align="end">8120</td></tr>
      <tr><th scope="row">Harbour Library</th><td>Harbour Street 14</td><td data-align="end">2430</td></tr>
      <tr><th scope="row">North Library</th><td>Station Road 3</td><td data-align="end">950</td></tr>
    </tbody>
  </table>
</hn-table>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      canvas.getByRole('table', { name: 'Visits last month' }),
    ).toBeVisible()
    await expect(
      canvas.getByRole('columnheader', { name: 'Library' }),
    ).toHaveStyle({ backgroundColor: 'rgb(91, 42, 134)' })
    await expect(canvas.queryByRole('region')).toBeNull()
  },
}

export const Secondary: Story = {
  render: () => ({
    template: `<hn-table variant="secondary">
  <table>
    <caption hnTableCaption>Visits last month</caption>
    <thead>
      <tr><th scope="col">Library</th><th scope="col">Address</th><th scope="col" data-align="end">Visits</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row">Central Library</th><td>Market Square 1</td><td data-align="end">8120</td></tr>
      <tr><th scope="row">Harbour Library</th><td>Harbour Street 14</td><td data-align="end">2430</td></tr>
      <tr><th scope="row">North Library</th><td>Station Road 3</td><td data-align="end">950</td></tr>
    </tbody>
  </table>
</hn-table>`,
  }),
}

/** Lower rows, for a lot of data. Every table is dense on a small screen. */
export const Dense: Story = {
  render: () => ({
    template: `<hn-table dense>
  <table>
    <caption hnTableCaption>Visits last month</caption>
    <thead>
      <tr><th scope="col">Library</th><th scope="col">Address</th><th scope="col" data-align="end">Visits</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row">Central Library</th><td>Market Square 1</td><td data-align="end">8120</td></tr>
      <tr><th scope="row">Harbour Library</th><td>Harbour Street 14</td><td data-align="end">2430</td></tr>
      <tr><th scope="row">North Library</th><td>Station Road 3</td><td data-align="end">950</td></tr>
    </tbody>
  </table>
</hn-table>`,
  }),
}

export const Zebra: Story = {
  render: () => ({
    template: `<hn-table zebra verticalLines>
  <table>
    <caption hnTableCaption>Visits last month</caption>
    <thead>
      <tr><th scope="col">Library</th><th scope="col">Address</th><th scope="col" data-align="end">Visits</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row">Central Library</th><td>Market Square 1</td><td data-align="end">8120</td></tr>
      <tr><th scope="row">Harbour Library</th><td>Harbour Street 14</td><td data-align="end">2430</td></tr>
      <tr><th scope="row">North Library</th><td>Station Road 3</td><td data-align="end">950</td></tr>
    </tbody>
  </table>
</hn-table>`,
  }),
}

/** The app sorts the rows, shows one page of them, and keeps the selection of every page. */
export const SortingAndSelection: Story = {
  ...example(LibraryTable, libraryTableSource),
  render: () => ({ template: `<app-library-table />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const names = () =>
      canvas.getAllByRole('rowheader').map((cell) => cell.textContent)
    const visits = canvas.getByRole('columnheader', { name: 'Visits' })
    const status = canvas.getByRole('status')
    await expect(names()).toEqual([
      'Central Library',
      'Harbour Library',
      'Island Library',
    ])

    await userEvent.tab()
    await userEvent.keyboard(' ')
    await waitFor(() => expect(status).toHaveTextContent('3 selected'))
    await userEvent.click(canvas.getByRole('button', { name: 'Next page' }))
    await waitFor(() => expect(names()).toHaveLength(2))
    await userEvent.click(
      canvas.getByRole('checkbox', { name: 'Select North Library' }),
    )
    await waitFor(() => expect(status).toHaveTextContent('4 selected'))

    const sort = within(visits).getByRole('button')
    // The checkbox of the first row has focus, and the header is before it.
    await userEvent.tab({ shift: true })
    await expect(sort).toHaveFocus()
    await expect(sort).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}{Enter}')
    await waitFor(() =>
      expect(visits).toHaveAttribute('aria-sort', 'descending'),
    )
    await expect(names()).toEqual([
      'Central Library',
      'Harbour Library',
      'West Library',
    ])
    await expect(
      canvas.getByRole('checkbox', { name: 'Select every row on this page' }),
    ).toBePartiallyChecked()
  },
}

/** A table that does not fit scrolls, also with the arrow keys. */
export const Scrolling: Story = {
  render: () => ({
    template: `<div style="inline-size: 15rem">
<hn-table>
  <table>
    <caption hnTableCaption>Visits last month</caption>
    <thead>
      <tr><th scope="col">Library</th><th scope="col">Address</th><th scope="col" data-align="end">Visits</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row">Central Library</th><td>Market Square 1</td><td data-align="end">8120</td></tr>
      <tr><th scope="row">Harbour Library</th><td>Harbour Street 14</td><td data-align="end">2430</td></tr>
      <tr><th scope="row">North Library</th><td>Station Road 3</td><td data-align="end">950</td></tr>
    </tbody>
  </table>
</hn-table>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const area = await within(canvasElement).findByRole('region', {
      name: 'Visits last month',
    })
    await userEvent.tab()
    await expect(area).toHaveFocus()
    await expect(area).toHaveAttribute('data-scroll-end')
    await expect(area).not.toHaveAttribute('data-scroll-start')
    await expect(canvasElement.scrollWidth).toBe(canvasElement.clientWidth)
  },
}

/** One selected row, and one that people cannot select. */
export const Selected: Story = {
  render: () => ({
    template: `<hn-table [selection]="['a']" [sort]="{ column: 'name', order: 'ascending' }">
  <table aria-label="Libraries">
    <thead>
      <tr><th hnTableSelectAll></th><th hnTableSortHeader="name">Library</th><th hnTableSortHeader="visits" data-align="end">Visits</th></tr>
    </thead>
    <tbody>
      <tr><td hnTableSelect="a" rowName="Central Library"></td><th scope="row">Central Library</th><td data-align="end">8120</td></tr>
      <tr><td hnTableSelect="b" rowName="Harbour Library"></td><th scope="row">Harbour Library</th><td data-align="end">2430</td></tr>
      <tr><td hnTableSelect="c" rowName="North Library" disabled></td><th scope="row">North Library</th><td data-align="end">950</td></tr>
    </tbody>
  </table>
</hn-table>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('checkbox', {
        name: 'Select North Library',
      }),
    ).toBeDisabled()
  },
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<hn-table [selection]="['a']" [sort]="{ column: 'name', order: 'ascending' }">
  <table aria-label="Libraries">
    <thead>
      <tr><th hnTableSelectAll></th><th hnTableSortHeader="name">Library</th><th hnTableSortHeader="visits" data-align="end">Visits</th></tr>
    </thead>
    <tbody>
      <tr><td hnTableSelect="a" rowName="Central Library"></td><th scope="row">Central Library</th><td data-align="end">8120</td></tr>
      <tr><td hnTableSelect="b" rowName="Harbour Library"></td><th scope="row">Harbour Library</th><td data-align="end">2430</td></tr>
      <tr><td hnTableSelect="c" rowName="North Library" disabled></td><th scope="row">North Library</th><td data-align="end">950</td></tr>
    </tbody>
  </table>
</hn-table>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focusVisible: true } },
  render: () => ({
    template: `<hn-table [selection]="['a']" [sort]="{ column: 'name', order: 'ascending' }">
  <table aria-label="Libraries">
    <thead>
      <tr><th hnTableSelectAll></th><th hnTableSortHeader="name">Library</th><th hnTableSortHeader="visits" data-align="end">Visits</th></tr>
    </thead>
    <tbody>
      <tr><td hnTableSelect="a" rowName="Central Library"></td><th scope="row">Central Library</th><td data-align="end">8120</td></tr>
      <tr><td hnTableSelect="b" rowName="Harbour Library"></td><th scope="row">Harbour Library</th><td data-align="end">2430</td></tr>
      <tr><td hnTableSelect="c" rowName="North Library" disabled></td><th scope="row">North Library</th><td data-align="end">950</td></tr>
    </tbody>
  </table>
</hn-table>`,
  }),
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <hn-table [sort]="{ column: 'name', order: 'ascending' }">
    <table>
      <caption hnTableCaption>الزيارات</caption>
      <thead>
        <tr><th hnTableSortHeader="name">المكتبة</th><th scope="col" data-align="end">الزيارات</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row">المكتبة المركزية</th><td data-align="end">8120</td></tr>
        <tr><th scope="row">مكتبة الميناء</th><td data-align="end">2430</td></tr>
      </tbody>
    </table>
  </hn-table>
</div>`,
  }),
}
