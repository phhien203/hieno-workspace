'use client'
import '@hieno/styles/table.css'
import '@hieno/tokens/tokens.css'
import {
  type ComponentProps,
  createContext,
  use,
  useCallback,
  useId,
  useMemo,
  useState,
} from 'react'
import { HnCheckbox } from '../checkbox'
import {
  cx,
  flag,
  useControllable,
  useIsomorphicLayoutEffect,
  useScrollable,
} from '../shared'
import { type HnTableTexts, useTableTexts } from './table-texts'

/** The background of the header row. */
export type HnTableVariant = 'primary' | 'secondary'

/** The column that the rows are in the order of. */
export interface HnTableSort {
  readonly column: string
  readonly order: 'ascending' | 'descending'
}

interface Row {
  readonly key: unknown
}

interface Table {
  readonly texts: HnTableTexts
  readonly sort: HnTableSort | undefined
  readonly sortBy: (column: string) => void
  readonly selected: ReadonlySet<unknown>
  readonly select: (keys: readonly unknown[], isSelected: boolean) => void
  /** The rows that the table shows and people can select. Not known before the first effect. */
  readonly rows: readonly Row[] | undefined
  readonly addRow: (row: Row) => () => void
  readonly nameTable: (captionId: string) => () => void
}

const TableContext = createContext<Table | undefined>(undefined)

function useTable() {
  const table = use(TableContext)
  if (!table) throw new Error('The parts of a table have to be in an HnTable')
  return table
}

export interface HnTableProps<Key = string> extends ComponentProps<'div'> {
  /** The background of the header row. */
  variant?: HnTableVariant
  /** Whether the rows are lower, for a lot of data. Every table is on a small screen. */
  dense?: boolean
  /** Whether every second row has a background. */
  zebra?: boolean
  /** Whether there are lines between the columns. */
  verticalLines?: boolean
  /** The order that people chose. The app sorts the rows. */
  sort?: HnTableSort
  /** The order at the start, when the app does not pass `sort`. */
  defaultSort?: HnTableSort
  /** Runs when people press the header of a column. */
  onSortChange?: (sort: HnTableSort) => void
  /** The keys of the selected rows, also of rows that the table does not show now. */
  selection?: readonly Key[]
  /** The selected rows at the start, when the app does not pass `selection`. */
  defaultSelection?: readonly Key[]
  /** Runs when people select rows, or clear them. */
  onSelectionChange?: (selection: readonly Key[]) => void
  /** The name of a table without a caption. */
  'aria-label'?: string
  /** Built-in texts to replace in this table. The others stay the same. */
  texts?: Partial<HnTableTexts>
}

const NO_KEYS: readonly never[] = []

/**
 * Gives the `<table>` inside it the Hieno appearance, and scrolls when the table does not fit.
 * It shows the rows that the app gives it, and tells the app how people want to sort and what
 * they select.
 */
export function HnTable<Key = string>({
  variant = 'primary',
  dense = false,
  zebra = false,
  verticalLines = false,
  sort: sortProp,
  defaultSort,
  onSortChange,
  selection: selectionProp,
  defaultSelection = NO_KEYS,
  onSelectionChange,
  texts,
  className,
  children,
  'aria-label': label,
  'aria-labelledby': labelledBy,
  ...props
}: HnTableProps<Key>) {
  const allTexts = useTableTexts(texts)
  const area = useScrollable()
  const [captionId, setCaptionId] = useState<string>()
  const [rows, setRows] = useState<readonly Row[]>()
  const [sort, setSort] = useControllable<HnTableSort | undefined>(
    sortProp,
    defaultSort,
    onSortChange as (sort: HnTableSort | undefined) => void,
  )
  const [selection, setSelection] = useControllable(
    selectionProp,
    defaultSelection,
    onSelectionChange,
  )

  const nameTable = useCallback((id: string) => {
    setCaptionId(id)
    return () => setCaptionId(undefined)
  }, [])
  const addRow = useCallback((row: Row) => {
    setRows((last = []) => [...last, row])
    return () => setRows((last) => last?.filter((other) => other !== row))
  }, [])

  const table = useMemo<Table>(
    () => ({
      texts: allTexts,
      sort,
      sortBy(column) {
        const isAscending =
          sort?.column === column && sort.order === 'ascending'
        setSort({ column, order: isAscending ? 'descending' : 'ascending' })
      },
      selected: new Set(selection),
      select(keys, isSelected) {
        const changed = new Set(keys)
        setSelection(
          isSelected
            ? [...new Set([...selection, ...(keys as readonly Key[])])]
            : selection.filter((key) => !changed.has(key)),
        )
      },
      rows,
      addRow,
      nameTable,
    }),
    [addRow, allTexts, nameTable, rows, selection, setSelection, setSort, sort],
  )

  return (
    <TableContext value={table}>
      <div
        {...props}
        data-slot="table"
        data-variant={variant}
        data-dense={flag(dense)}
        data-zebra={flag(zebra)}
        data-vertical-lines={flag(verticalLines)}
        className={cx('hn-table', className)}
      >
        <div
          {...area.props}
          className="hn-table-scroll"
          // The name belongs to the area that scrolls.
          {...(area.isScrollable && {
            role: 'region',
            'aria-label': label,
            'aria-labelledby': labelledBy ?? (label ? undefined : captionId),
          })}
        >
          <div className="hn-table-fit">{children}</div>
        </div>
      </div>
    </TableContext>
  )
}

export type HnTableCaptionProps = ComponentProps<'caption'>

/** The name of a table: a native `<caption>`. */
export function HnTableCaption({
  className,
  id: idProp,
  ...props
}: HnTableCaptionProps) {
  const ownId = useId()
  const id = idProp ?? ownId
  const { nameTable } = useTable()
  useIsomorphicLayoutEffect(() => nameTable(id), [id, nameTable])
  return (
    <caption
      {...props}
      id={id}
      data-slot="table-caption"
      className={cx('hn-table-caption', className)}
    />
  )
}

export interface HnTableSortHeaderProps extends ComponentProps<'th'> {
  /** The name of the column, which `sort` gives to the app. */
  column: string
}

/** The header of a column that people can sort by: a `<th>` with a button. */
export function HnTableSortHeader({
  column,
  className,
  children,
  ...props
}: HnTableSortHeaderProps) {
  const { sort, sortBy } = useTable()
  return (
    <th
      scope="col"
      {...props}
      data-slot="table-sort-header"
      aria-sort={sort?.column === column ? sort.order : undefined}
      className={cx('hn-table-sort-header', className)}
    >
      <button
        className="hn-table-sort"
        type="button"
        onClick={() => sortBy(column)}
      >
        <span>{children}</span>
      </button>
    </th>
  )
}

export interface HnTableSelectProps extends Omit<
  ComponentProps<'td'>,
  'children'
> {
  /** What `selection` holds for this row, such as an id. */
  rowKey: unknown
  /** What the row is about. Screen readers say it with the checkbox. */
  rowName: string
  /** Whether people cannot select the row. */
  disabled?: boolean
}

/** The cell with the checkbox of a row: a `<td>`. */
export function HnTableSelect({
  rowKey,
  rowName,
  disabled = false,
  className,
  ...props
}: HnTableSelectProps) {
  const { addRow, select, selected, texts } = useTable()
  useIsomorphicLayoutEffect(
    () => (disabled ? undefined : addRow({ key: rowKey })),
    [addRow, disabled, rowKey],
  )
  return (
    <td
      {...props}
      data-slot="table-select"
      className={cx('hn-table-select', className)}
    >
      <HnCheckbox
        aria-label={texts.selectRow(rowName)}
        checked={selected.has(rowKey)}
        disabled={disabled}
        onCheckedChange={(checked) => select([rowKey], checked)}
      />
    </td>
  )
}

export type HnTableSelectAllProps = Omit<ComponentProps<'th'>, 'children'>

/**
 * The header cell with a checkbox for every row that the table shows now: a `<th>`. It does not
 * change the selection of other pages.
 */
export function HnTableSelectAll({
  className,
  ...props
}: HnTableSelectAllProps) {
  const { rows, select, selected, texts } = useTable()
  const keys = rows?.map(({ key }) => key) ?? []
  const count = keys.filter((key) => selected.has(key)).length
  const isAll = count > 0 && count === keys.length
  return (
    <th
      scope="col"
      {...props}
      data-slot="table-select-all"
      className={cx('hn-table-select', className)}
    >
      <HnCheckbox
        aria-label={texts.selectAll}
        checked={isAll}
        // The rows are not known on the server.
        disabled={rows?.length === 0}
        indeterminate={count > 0 && !isAll}
        onCheckedChange={() => select(keys, !isAll)}
      />
    </th>
  )
}
