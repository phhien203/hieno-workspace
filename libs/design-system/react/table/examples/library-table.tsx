import { useState } from 'react'
import { HnButton } from '@hieno/react/button'
import {
  HnTable,
  HnTableCaption,
  HnTableSelect,
  HnTableSelectAll,
  type HnTableSort,
  HnTableSortHeader,
} from '@hieno/react/table'

// With a lot of data, the server sorts the rows and gives one page of them.
const LIBRARIES = [
  { id: 'cen', name: 'Central Library', visits: 8120 },
  { id: 'nor', name: 'North Library', visits: 950 },
  { id: 'har', name: 'Harbour Library', visits: 2430 },
  { id: 'isl', name: 'Island Library', visits: 310 },
  { id: 'wes', name: 'West Library', visits: 1780 },
]
const PAGE_SIZE = 3
const PAGE_COUNT = Math.ceil(LIBRARIES.length / PAGE_SIZE)

function pageOf({ column, order }: HnTableSort, page: number) {
  const direction = order === 'ascending' ? 1 : -1
  return [...LIBRARIES]
    .sort(
      (a, b) =>
        direction *
        (column === 'visits'
          ? a.visits - b.visits
          : a.name.localeCompare(b.name)),
    )
    .slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)
}

export function LibraryTable() {
  const [page, setPage] = useState(0)
  const [selection, setSelection] = useState<readonly string[]>([])
  const [sort, setSort] = useState<HnTableSort>({
    column: 'name',
    order: 'ascending',
  })

  function goTo(next: number) {
    if (next >= 0 && next < PAGE_COUNT) setPage(next)
  }

  return (
    <div style={{ fontFamily: 'var(--hn-body-font-family)' }}>
      <HnTable
        selection={selection}
        onSelectionChange={setSelection}
        sort={sort}
        onSortChange={(next) => {
          setSort(next)
          setPage(0)
        }}
      >
        <table>
          <HnTableCaption>Visits last month</HnTableCaption>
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
            {pageOf(sort, page).map(({ id, name, visits }) => (
              <tr key={id}>
                <HnTableSelect rowKey={id} rowName={name} />
                <th scope="row">{name}</th>
                <td data-align="end">{visits}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </HnTable>
      <p role="status">
        {`Page ${page + 1} of ${PAGE_COUNT}. ${selection.length} selected.`}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
        <HnButton
          type="button"
          size="small"
          variant="secondary"
          aria-disabled={page === 0}
          onClick={() => goTo(page - 1)}
        >
          Previous page
        </HnButton>
        <HnButton
          type="button"
          size="small"
          variant="secondary"
          aria-disabled={page === PAGE_COUNT - 1}
          onClick={() => goTo(page + 1)}
        >
          Next page
        </HnButton>
      </div>
    </div>
  )
}
