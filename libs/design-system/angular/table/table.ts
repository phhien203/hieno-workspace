import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  contentChildren,
  forwardRef,
  inject,
  input,
  model,
} from '@angular/core'
import { HnCheckbox } from '@hieno/angular/checkbox'
import { HnScrollable } from '@hieno/angular/shared'
import { HN_TABLE_TEXTS, type HnTableTexts } from './table-texts'

/** The background of the header row. */
export type HnTableVariant = 'primary' | 'secondary'

/** The column that the rows are in the order of. */
export interface HnTableSort {
  readonly column: string
  readonly order: 'ascending' | 'descending'
}

let nextId = 0

/** The name of a table. Use it on the `<caption>`. */
@Directive({
  selector: 'caption[hnTableCaption]',
  host: { class: 'hn-table-caption', '[id]': 'id' },
})
export class HnTableCaption {
  readonly id = `hn-table-caption-${nextId++}`
}

/**
 * Gives the `<table>` inside it the Hieno appearance, and scrolls when the table does not
 * fit. It shows the rows that the app gives it, and tells the app how people want to sort
 * and what they select.
 *
 * @import import { HnTable, HnTableCaption, HnTableSelect, HnTableSelectAll, HnTableSortHeader } from '@hieno/angular/table'
 */
@Component({
  selector: 'hn-table',
  imports: [HnScrollable],
  template: `
    <div
      #area="hnScrollable"
      class="hn-table-scroll"
      hnScrollable
      [attr.role]="area.isScrollable() ? 'region' : null"
      [attr.aria-label]="area.isScrollable() ? label() : null"
      [attr.aria-labelledby]="area.isScrollable() ? labelledBy() : null"
    >
      <div class="hn-table-fit"><ng-content /></div>
    </div>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/table.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-table',
    '[attr.data-variant]': 'variant()',
    '[attr.data-dense]': 'dense() ? "" : null',
    '[attr.data-zebra]': 'zebra() ? "" : null',
    '[attr.data-vertical-lines]': 'verticalLines() ? "" : null',
    // The name belongs to the area that scrolls.
    '[attr.aria-label]': 'null',
  },
})
export class HnTable<Key = unknown> {
  private readonly caption = contentChild(HnTableCaption, { descendants: true })
  private readonly rows = contentChildren<HnTableSelect<Key>>(
    forwardRef(() => HnTableSelect),
    { descendants: true },
  )

  /** The background of the header row. */
  readonly variant = input<HnTableVariant>('primary')

  /** Whether the rows are lower, for a lot of data. Every table is on a small screen. */
  readonly dense = input(false, { transform: booleanAttribute })

  /** Whether every second row has a background. */
  readonly zebra = input(false, { transform: booleanAttribute })

  /** Whether there are lines between the columns. */
  readonly verticalLines = input(false, { transform: booleanAttribute })

  /** The order that people chose. The app sorts the rows. */
  readonly sort = model<HnTableSort>()

  /** The keys of the selected rows, also of rows that the table does not show now. */
  readonly selection = model<readonly Key[]>([])

  /** The name of a table without a caption. */
  readonly label = input<string | null>(null, { alias: 'aria-label' })

  /** Built-in texts to replace in this table. The others stay the same. */
  readonly texts = input<Partial<HnTableTexts>>({})

  private readonly sharedTexts = inject(HN_TABLE_TEXTS)
  /** @internal */
  readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))

  protected readonly labelledBy = computed(() =>
    this.label() ? null : (this.caption()?.id ?? null),
  )

  private readonly selected = computed(() => new Set(this.selection()))
  private readonly pageKeys = computed(() =>
    this.rows()
      .filter((row) => !row.disabled())
      .map((row) => row.key()),
  )

  /** @internal */
  readonly canSelect = computed(() => this.pageKeys().length > 0)
  /** @internal */
  readonly pageState = computed<'all' | 'some' | 'none'>(() => {
    const keys = this.pageKeys()
    const count = keys.filter((key) => this.isSelected(key)).length
    if (count === 0) return 'none'
    return count === keys.length ? 'all' : 'some'
  })

  /** @internal */
  isSelected(key: Key): boolean {
    return this.selected().has(key)
  }

  /** @internal */
  select(keys: readonly Key[], isSelected: boolean) {
    const changed = new Set(keys)
    this.selection.update((selection) =>
      isSelected
        ? [...new Set([...selection, ...keys])]
        : selection.filter((key) => !changed.has(key)),
    )
  }

  /** @internal */
  selectPage(isSelected: boolean) {
    this.select(this.pageKeys(), isSelected)
  }

  /** @internal */
  sortBy(column: string) {
    const { column: current, order } = this.sort() ?? {}
    const isAscending = current === column && order === 'ascending'
    this.sort.set({ column, order: isAscending ? 'descending' : 'ascending' })
  }
}

/** The header of a column that people can sort by. The value is the name of the column. */
@Component({
  selector: 'th[hnTableSortHeader]',
  template: `
    <button
      class="hn-table-sort"
      type="button"
      (click)="table.sortBy(column())"
    >
      <span><ng-content /></span>
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-table-sort-header',
    scope: 'col',
    '[attr.aria-sort]': 'order()',
  },
})
export class HnTableSortHeader {
  protected readonly table = inject(HnTable)

  /** The name of the column, which `sort` gives to the app. */
  readonly column = input.required<string>({ alias: 'hnTableSortHeader' })

  protected readonly order = computed(() => {
    const sort = this.table.sort()
    return sort?.column === this.column() ? sort.order : null
  })
}

/** The cell with the checkbox of a row. The value is the key of the row. */
@Component({
  selector: 'td[hnTableSelect]',
  imports: [HnCheckbox],
  template: `
    <input
      type="checkbox"
      hnCheckbox
      [attr.aria-label]="table.allTexts().selectRow(rowName())"
      [checked]="table.isSelected(key())"
      [disabled]="disabled()"
      (change)="table.select([key()], !table.isSelected(key()))"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-table-select' },
})
export class HnTableSelect<Key = unknown> {
  protected readonly table = inject<HnTable<Key>>(HnTable)

  /** What `selection` holds for this row, such as an id. */
  readonly key = input.required<Key>({ alias: 'hnTableSelect' })

  /** What the row is about. Screen readers say it with the checkbox. */
  readonly rowName = input.required<string>()

  /** Whether people cannot select the row. */
  readonly disabled = input(false, { transform: booleanAttribute })
}

/**
 * The header cell with a checkbox for every row that the table shows now. It does not change
 * the selection of other pages.
 */
@Component({
  selector: 'th[hnTableSelectAll]',
  imports: [HnCheckbox],
  template: `
    <input
      type="checkbox"
      hnCheckbox
      [attr.aria-label]="table.allTexts().selectAll"
      [checked]="table.pageState() === 'all'"
      [disabled]="!table.canSelect()"
      [indeterminate]="table.pageState() === 'some'"
      (change)="table.selectPage(table.pageState() !== 'all')"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-table-select', scope: 'col' },
})
export class HnTableSelectAll {
  protected readonly table = inject(HnTable)
}
