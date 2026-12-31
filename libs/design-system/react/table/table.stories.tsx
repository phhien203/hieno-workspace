import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { example } from '../.storybook/example'
import { LibraryTable } from './examples/library-table'
import libraryTableSource from './examples/library-table.tsx?raw'
import {
  HnTable,
  HnTableCaption,
  HnTableSelect,
  HnTableSelectAll,
  HnTableSortHeader,
} from '@hieno/react/table'

const meta: Meta<typeof HnTable> = {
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
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnTable>

export const Default: Story = {
  render: () => (
    <HnTable>
      <table>
        <HnTableCaption>Visits last month</HnTableCaption>
        <thead>
          <tr>
            <th scope="col">Library</th>
            <th scope="col">Address</th>
            <th scope="col" data-align="end">
              Visits
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Central Library</th>
            <td>Market Square 1</td>
            <td data-align="end">8120</td>
          </tr>
          <tr>
            <th scope="row">Harbour Library</th>
            <td>Harbour Street 14</td>
            <td data-align="end">2430</td>
          </tr>
          <tr>
            <th scope="row">North Library</th>
            <td>Station Road 3</td>
            <td data-align="end">950</td>
          </tr>
        </tbody>
      </table>
    </HnTable>
  ),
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
  render: () => (
    <HnTable variant="secondary">
      <table>
        <HnTableCaption>Visits last month</HnTableCaption>
        <thead>
          <tr>
            <th scope="col">Library</th>
            <th scope="col">Address</th>
            <th scope="col" data-align="end">
              Visits
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Central Library</th>
            <td>Market Square 1</td>
            <td data-align="end">8120</td>
          </tr>
          <tr>
            <th scope="row">Harbour Library</th>
            <td>Harbour Street 14</td>
            <td data-align="end">2430</td>
          </tr>
          <tr>
            <th scope="row">North Library</th>
            <td>Station Road 3</td>
            <td data-align="end">950</td>
          </tr>
        </tbody>
      </table>
    </HnTable>
  ),
}

/** Lower rows, for a lot of data. Every table is dense on a small screen. */
export const Dense: Story = {
  render: () => (
    <HnTable dense>
      <table>
        <HnTableCaption>Visits last month</HnTableCaption>
        <thead>
          <tr>
            <th scope="col">Library</th>
            <th scope="col">Address</th>
            <th scope="col" data-align="end">
              Visits
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Central Library</th>
            <td>Market Square 1</td>
            <td data-align="end">8120</td>
          </tr>
          <tr>
            <th scope="row">Harbour Library</th>
            <td>Harbour Street 14</td>
            <td data-align="end">2430</td>
          </tr>
          <tr>
            <th scope="row">North Library</th>
            <td>Station Road 3</td>
            <td data-align="end">950</td>
          </tr>
        </tbody>
      </table>
    </HnTable>
  ),
}

export const Zebra: Story = {
  render: () => (
    <HnTable zebra verticalLines>
      <table>
        <HnTableCaption>Visits last month</HnTableCaption>
        <thead>
          <tr>
            <th scope="col">Library</th>
            <th scope="col">Address</th>
            <th scope="col" data-align="end">
              Visits
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Central Library</th>
            <td>Market Square 1</td>
            <td data-align="end">8120</td>
          </tr>
          <tr>
            <th scope="row">Harbour Library</th>
            <td>Harbour Street 14</td>
            <td data-align="end">2430</td>
          </tr>
          <tr>
            <th scope="row">North Library</th>
            <td>Station Road 3</td>
            <td data-align="end">950</td>
          </tr>
        </tbody>
      </table>
    </HnTable>
  ),
}

/** The app sorts the rows, shows one page of them, and keeps the selection of every page. */
export const SortingAndSelection: Story = {
  ...example(libraryTableSource),
  render: () => <LibraryTable />,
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
  render: () => (
    <div style={{ inlineSize: '15rem' }}>
      <HnTable>
        <table>
          <HnTableCaption>Visits last month</HnTableCaption>
          <thead>
            <tr>
              <th scope="col">Library</th>
              <th scope="col">Address</th>
              <th scope="col" data-align="end">
                Visits
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Central Library</th>
              <td>Market Square 1</td>
              <td data-align="end">8120</td>
            </tr>
            <tr>
              <th scope="row">Harbour Library</th>
              <td>Harbour Street 14</td>
              <td data-align="end">2430</td>
            </tr>
            <tr>
              <th scope="row">North Library</th>
              <td>Station Road 3</td>
              <td data-align="end">950</td>
            </tr>
          </tbody>
        </table>
      </HnTable>
    </div>
  ),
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
  render: () => (
    <HnTable
      defaultSelection={['a']}
      defaultSort={{ column: 'name', order: 'ascending' }}
    >
      <table aria-label="Libraries">
        <thead>
          <tr>
            <HnTableSelectAll />
            <HnTableSortHeader column="name">Library</HnTableSortHeader>
            <HnTableSortHeader column="visits" data-align="end">
              Visits
            </HnTableSortHeader>
          </tr>
        </thead>
        <tbody>
          <tr>
            <HnTableSelect rowKey="a" rowName="Central Library" />
            <th scope="row">Central Library</th>
            <td data-align="end">8120</td>
          </tr>
          <tr>
            <HnTableSelect rowKey="b" rowName="Harbour Library" />
            <th scope="row">Harbour Library</th>
            <td data-align="end">2430</td>
          </tr>
          <tr>
            <HnTableSelect rowKey="c" rowName="North Library" disabled />
            <th scope="row">North Library</th>
            <td data-align="end">950</td>
          </tr>
        </tbody>
      </table>
    </HnTable>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('checkbox', {
        name: 'Select North Library',
      }),
    ).toBeDisabled()
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnTable
      defaultSelection={['a']}
      defaultSort={{ column: 'name', order: 'ascending' }}
    >
      <table aria-label="Libraries">
        <thead>
          <tr>
            <HnTableSelectAll />
            <HnTableSortHeader column="name">Library</HnTableSortHeader>
            <HnTableSortHeader column="visits" data-align="end">
              Visits
            </HnTableSortHeader>
          </tr>
        </thead>
        <tbody>
          <tr>
            <HnTableSelect rowKey="a" rowName="Central Library" />
            <th scope="row">Central Library</th>
            <td data-align="end">8120</td>
          </tr>
          <tr>
            <HnTableSelect rowKey="b" rowName="Harbour Library" />
            <th scope="row">Harbour Library</th>
            <td data-align="end">2430</td>
          </tr>
          <tr>
            <HnTableSelect rowKey="c" rowName="North Library" disabled />
            <th scope="row">North Library</th>
            <td data-align="end">950</td>
          </tr>
        </tbody>
      </table>
    </HnTable>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => (
    <HnTable
      defaultSelection={['a']}
      defaultSort={{ column: 'name', order: 'ascending' }}
    >
      <table aria-label="Libraries">
        <thead>
          <tr>
            <HnTableSelectAll />
            <HnTableSortHeader column="name">Library</HnTableSortHeader>
            <HnTableSortHeader column="visits" data-align="end">
              Visits
            </HnTableSortHeader>
          </tr>
        </thead>
        <tbody>
          <tr>
            <HnTableSelect rowKey="a" rowName="Central Library" />
            <th scope="row">Central Library</th>
            <td data-align="end">8120</td>
          </tr>
          <tr>
            <HnTableSelect rowKey="b" rowName="Harbour Library" />
            <th scope="row">Harbour Library</th>
            <td data-align="end">2430</td>
          </tr>
          <tr>
            <HnTableSelect rowKey="c" rowName="North Library" disabled />
            <th scope="row">North Library</th>
            <td data-align="end">950</td>
          </tr>
        </tbody>
      </table>
    </HnTable>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnTable defaultSort={{ column: 'name', order: 'ascending' }}>
        <table>
          <HnTableCaption>الزيارات</HnTableCaption>
          <thead>
            <tr>
              <HnTableSortHeader column="name">المكتبة</HnTableSortHeader>
              <th scope="col" data-align="end">
                الزيارات
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">المكتبة المركزية</th>
              <td data-align="end">8120</td>
            </tr>
            <tr>
              <th scope="row">مكتبة الميناء</th>
              <td data-align="end">2430</td>
            </tr>
          </tbody>
        </table>
      </HnTable>
    </div>
  ),
}
