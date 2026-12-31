import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import {
  HnTable,
  HnTableCaption,
  type HnTableProps,
  HnTableSelect,
  HnTableSelectAll,
  HnTableSortHeader,
  HnTableTextsProvider,
} from './index'

const PAGES = [
  [
    { id: 'a', name: 'Central' },
    { id: 'b', name: 'North' },
  ],
  [
    { id: 'c', name: 'South' },
    { id: 'd', name: 'West', closed: true },
  ],
  [],
]
const ALL = 'Select every row on this page'

function Libraries({ page = 0, ...props }: HnTableProps & { page?: number }) {
  return (
    <HnTable data-testid="table" {...props}>
      <table>
        <HnTableCaption>Libraries</HnTableCaption>
        <thead>
          <tr>
            <HnTableSelectAll />
            <HnTableSortHeader column="name">Name</HnTableSortHeader>
            <HnTableSortHeader column="visits">Visits</HnTableSortHeader>
          </tr>
        </thead>
        <tbody>
          {PAGES[page]?.map(({ id, name, ...row }) => (
            <tr key={id}>
              <HnTableSelect
                rowKey={id}
                rowName={name}
                disabled={'closed' in row}
              />
              <th scope="row">{name}</th>
              <td>1</td>
            </tr>
          ))}
        </tbody>
      </table>
    </HnTable>
  )
}

const box = (name: string) =>
  screen.getByRole<HTMLInputElement>('checkbox', { name })
const header = (name: string) => screen.getByRole('columnheader', { name })
const press = (name: string) =>
  userEvent.click(screen.getByRole('button', { name }))

describe('HnTable', () => {
  it('keeps the native table, and passes its props to the styles', () => {
    render(<Libraries variant="secondary" dense className="mine" />)
    const table = screen.getByTestId('table')
    expect(screen.getByRole('table', { name: 'Libraries' })).toBeTruthy()
    expect(table.className).toBe('hn-table mine')
    expect(table.dataset).toMatchObject({ variant: 'secondary', dense: '' })
    expect(table.hasAttribute('data-zebra')).toBe(false)
  })

  it('reports how to sort, and leaves the rows to the app', async () => {
    const sorted = vi.fn()
    render(<Libraries onSortChange={sorted} />)
    expect(header('Name').getAttribute('scope')).toBe('col')
    expect(header('Name').hasAttribute('aria-sort')).toBe(false)

    await press('Name')
    expect(header('Name').getAttribute('aria-sort')).toBe('ascending')
    await press('Name')
    expect(header('Name').getAttribute('aria-sort')).toBe('descending')
    await press('Visits')
    expect(header('Name').hasAttribute('aria-sort')).toBe(false)
    expect(sorted.mock.calls.flat()).toEqual([
      { column: 'name', order: 'ascending' },
      { column: 'name', order: 'descending' },
      { column: 'visits', order: 'ascending' },
    ])
    expect(
      screen.getAllByRole('rowheader').map((cell) => cell.textContent),
    ).toEqual(['Central', 'North'])
  })

  it('does not change what the app controls', async () => {
    const selected = vi.fn()
    render(
      <Libraries
        sort={{ column: 'visits', order: 'ascending' }}
        selection={['a']}
        onSelectionChange={selected}
      />,
    )
    await press('Name')
    expect(header('Visits').getAttribute('aria-sort')).toBe('ascending')
    await userEvent.click(box('Select North'))
    expect(selected).toHaveBeenCalledWith(['a', 'b'])
    expect(box('Select North').checked).toBe(false)
  })

  it('selects one row, every row of the page, and none', async () => {
    const selected = vi.fn()
    render(<Libraries onSelectionChange={selected} />)
    await userEvent.click(box('Select North'))
    expect(box(ALL).indeterminate).toBe(true)
    expect(box(ALL).checked).toBe(false)

    await userEvent.click(box(ALL))
    expect(selected).toHaveBeenLastCalledWith(['b', 'a'])
    expect(box(ALL).checked).toBe(true)
    expect(box(ALL).indeterminate).toBe(false)
    expect(box('Select Central').checked).toBe(true)

    await userEvent.click(box(ALL))
    expect(selected).toHaveBeenLastCalledWith([])
    expect(box('Select Central').checked).toBe(false)
  })

  it('keeps the selection of other pages, and leaves out rows that people cannot select', async () => {
    function Pages() {
      const [page, setPage] = useState(0)
      return (
        <>
          <Libraries page={page} onSelectionChange={selected} />
          {PAGES.map((_, index) => (
            <button key={index} onClick={() => setPage(index)}>
              {`Page ${index}`}
            </button>
          ))}
        </>
      )
    }
    const selected = vi.fn()
    render(<Pages />)
    await userEvent.click(box(ALL))
    await press('Page 1')
    expect(box(ALL).checked).toBe(false)
    expect(box(ALL).indeterminate).toBe(false)
    expect(box('Select West').disabled).toBe(true)

    await userEvent.click(box(ALL))
    expect(selected).toHaveBeenLastCalledWith(['a', 'b', 'c'])
    expect(box(ALL).checked).toBe(true)
    await userEvent.click(box(ALL))
    expect(selected).toHaveBeenLastCalledWith(['a', 'b'])

    await press('Page 2')
    expect(box(ALL).disabled).toBe(true)
    await press('Page 0')
    expect(box('Select Central').checked).toBe(true)
  })

  it('uses the texts of the app', () => {
    render(
      <HnTableTextsProvider
        texts={{
          selectAll: 'Valitse kaikki',
          selectRow: (name) => `Valitse ${name}`,
        }}
      >
        <Libraries texts={{ selectAll: 'Valitse kirjastot' }} />
      </HnTableTextsProvider>,
    )
    expect(box('Valitse kirjastot')).toBeTruthy()
    expect(box('Valitse North')).toBeTruthy()
  })
})
