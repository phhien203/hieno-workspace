import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core'
import { HnButton } from '@hieno/angular/button'
import {
  HnTable,
  HnTableCaption,
  HnTableSelect,
  HnTableSelectAll,
  type HnTableSort,
  HnTableSortHeader,
} from '@hieno/angular/table'

interface Library {
  readonly id: string
  readonly name: string
  readonly visits: number
}

// With a lot of data, the server sorts the rows and gives one page of them.
const LIBRARIES: Library[] = [
  { id: 'cen', name: 'Central Library', visits: 8120 },
  { id: 'nor', name: 'North Library', visits: 950 },
  { id: 'har', name: 'Harbour Library', visits: 2430 },
  { id: 'isl', name: 'Island Library', visits: 310 },
  { id: 'wes', name: 'West Library', visits: 1780 },
]
const PAGE_SIZE = 3

@Component({
  selector: 'app-library-table',
  imports: [
    HnButton,
    HnTable,
    HnTableCaption,
    HnTableSelect,
    HnTableSelectAll,
    HnTableSortHeader,
  ],
  template: `
    <hn-table
      [(selection)]="selection"
      [sort]="sort()"
      (sortChange)="sortBy($event)"
    >
      <table>
        <caption hnTableCaption>
          Visits last month
        </caption>
        <thead>
          <tr>
            <th hnTableSelectAll></th>
            <th hnTableSortHeader="name">Library</th>
            <th hnTableSortHeader="visits" data-align="end">Visits</th>
          </tr>
        </thead>
        <tbody>
          @for (library of rows(); track library.id) {
            <tr>
              <td [hnTableSelect]="library.id" [rowName]="library.name"></td>
              <th scope="row">{{ library.name }}</th>
              <td data-align="end">{{ library.visits }}</td>
            </tr>
          }
        </tbody>
      </table>
    </hn-table>
    <p role="status">
      Page {{ page() + 1 }} of {{ pageCount }}.
      {{ selection().length }} selected.
    </p>
    <div class="pages">
      <button
        hnButton
        type="button"
        size="small"
        variant="secondary"
        [attr.aria-disabled]="page() === 0"
        (click)="goTo(page() - 1)"
      >
        Previous page
      </button>
      <button
        hnButton
        type="button"
        size="small"
        variant="secondary"
        [attr.aria-disabled]="page() === pageCount - 1"
        (click)="goTo(page() + 1)"
      >
        Next page
      </button>
    </div>
  `,
  styles: `
    :host {
      display: block;
      font-family: var(--hn-body-font-family);
    }

    .pages {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LibraryTable {
  protected readonly pageCount = Math.ceil(LIBRARIES.length / PAGE_SIZE)
  protected readonly page = signal(0)
  protected readonly selection = signal<readonly unknown[]>([])
  protected readonly sort = signal<HnTableSort>({
    column: 'name',
    order: 'ascending',
  })

  protected readonly rows = computed(() => {
    const { column, order } = this.sort()
    const direction = order === 'ascending' ? 1 : -1
    const start = this.page() * PAGE_SIZE
    return [...LIBRARIES]
      .sort(
        (a, b) =>
          direction *
          (column === 'visits'
            ? a.visits - b.visits
            : a.name.localeCompare(b.name)),
      )
      .slice(start, start + PAGE_SIZE)
  })

  protected sortBy(sort: HnTableSort | undefined) {
    if (!sort) return
    this.sort.set(sort)
    this.page.set(0)
  }

  protected goTo(page: number) {
    if (page >= 0 && page < this.pageCount) this.page.set(page)
  }
}
