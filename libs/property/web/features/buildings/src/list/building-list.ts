import { DatePipe } from '@angular/common'
import {
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core'
import { ActivatedRoute, Router, RouterLink } from '@angular/router'
import { HnButton } from '@hieno/angular/button'
import {
  HnEmpty,
  HnEmptyActions,
  HnEmptyHeading,
  HnEmptyIcon,
} from '@hieno/angular/empty'
import { HnField, HnLabel } from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'
import { HnLink } from '@hieno/angular/link'
import { HnNotification } from '@hieno/angular/notification'
import { HnPagination } from '@hieno/angular/pagination'
import { HnSearchInput } from '@hieno/angular/search-input'
import { HnSkeleton } from '@hieno/angular/skeleton'
import {
  HnTable,
  type HnTableSort,
  HnTableSortHeader,
} from '@hieno/angular/table'
import { HnHeading } from '@hieno/angular/typography'
import { NgIcon, provideIcons } from '@ng-icons/core'
import { lucideBuilding2, lucidePlus } from '@ng-icons/lucide'
import type { BuildingPage } from '@property/api-contract'
import { KIND_NAMES } from '@property/checklist-rules'
import { CurrentTenant } from '@property/tenancy'
import { type BuildingQuery, BuildingsApi } from '../buildings-api'
import { toOrder, toPage, toSearch, toSort } from './query-params'

const SEARCH_DELAY = 300

/** The buildings of the company. The address holds the search, order and page. */
@Component({
  selector: 'property-building-list',
  imports: [
    DatePipe,
    HnButton,
    HnEmpty,
    HnEmptyActions,
    HnEmptyHeading,
    HnEmptyIcon,
    HnField,
    HnHeading,
    HnInput,
    HnLabel,
    HnLink,
    HnNotification,
    HnPagination,
    HnSearchInput,
    HnSkeleton,
    HnTable,
    HnTableSortHeader,
    NgIcon,
    RouterLink,
  ],
  providers: [BuildingsApi],
  viewProviders: [provideIcons({ lucideBuilding2, lucidePlus })],
  templateUrl: './building-list.html',
  styleUrl: './building-list.css',
})
export class BuildingList {
  private readonly router = inject(Router)
  private readonly route = inject(ActivatedRoute)
  private readonly current = inject(CurrentTenant)

  // The router sets these from the address.
  readonly search = input('', { transform: toSearch })
  readonly sort = input('name', { transform: toSort })
  readonly order = input('ascending', { transform: toOrder })
  readonly page = input(1, { transform: toPage })

  protected readonly kindNames = KIND_NAMES
  protected readonly canCreate = this.current.can('building.create')
  protected readonly canUpdate = this.current.can('building.update')
  protected readonly saved = savedName(this.router)

  protected readonly result = inject(BuildingsApi).list(() => ({
    search: this.search(),
    sort: this.sort(),
    order: this.order(),
    page: this.page(),
  }))

  /** The last page that we got, so the table stays while the next one loads. */
  protected readonly shown = linkedSignal<
    BuildingPage | undefined,
    BuildingPage | undefined
  >({
    source: () => (this.result.hasValue() ? this.result.value() : undefined),
    computation: (next, previous) => next ?? previous?.value,
  })

  protected readonly tableSort = computed(() => ({
    column: this.sort(),
    order: this.order(),
  }))

  protected readonly status = computed(() => {
    if (this.result.error()) return ''
    if (this.result.isLoading()) return 'Loading buildings…'
    const total = this.shown()?.total ?? 0
    return total === 1 ? '1 building' : `${total} buildings`
  })

  private sentSearch: string | undefined
  private timer: ReturnType<typeof setTimeout> | undefined

  /** The text in the search box. An answer to our own search must not undo newer typing. */
  protected readonly typed = linkedSignal<string, string>({
    source: this.search,
    computation: (search, previous) =>
      previous && search === this.sentSearch ? previous.value : search,
  })

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer))
  }

  protected type(event: Event) {
    this.typed.set((event.target as HTMLInputElement).value)
    clearTimeout(this.timer)
    this.timer = setTimeout(() => this.applySearch(), SEARCH_DELAY)
  }

  protected applySearch() {
    clearTimeout(this.timer)
    const search = this.typed().trim()
    if (search === this.search()) return

    this.sentSearch = search
    // One step in the history for a whole search is enough.
    this.open({ search, page: 1 }, true)
  }

  protected clearSearch() {
    this.typed.set('')
    this.applySearch()
  }

  protected sortBy(sort: HnTableSort | undefined) {
    if (!sort) return
    this.open({ sort: toSort(sort.column), order: sort.order, page: 1 })
  }

  protected openPage(page: number) {
    this.open({ page })
  }

  protected readonly pageHref = (page: number) =>
    this.router.serializeUrl(this.urlFor({ page }))

  private open(change: Partial<BuildingQuery>, replaceUrl = false) {
    void this.router.navigateByUrl(this.urlFor(change), { replaceUrl })
  }

  /** Leaves defaults out of the address. */
  private urlFor(change: Partial<BuildingQuery>) {
    const query = {
      search: this.search(),
      sort: this.sort(),
      order: this.order(),
      page: this.page(),
      ...change,
    }
    return this.router.createUrlTree([], {
      relativeTo: this.route,
      queryParams: {
        search: query.search || null,
        sort: query.sort === 'name' ? null : query.sort,
        order: query.order === 'ascending' ? null : query.order,
        page: query.page === 1 ? null : query.page,
      },
    })
  }
}

/** The form gives the name of the building that it saved. A reload does not repeat it. */
function savedName(router: Router): string | undefined {
  const info = router.currentNavigation()?.extras.info as
    { readonly saved?: string } | undefined
  return info?.saved
}
