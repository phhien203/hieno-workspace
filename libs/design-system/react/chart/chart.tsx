'use client'
import { Collapsible } from '@base-ui/react/collapsible'
import '@hieno/styles/chart.css'
import '@hieno/tokens/tokens.css'
import {
  type CSSProperties,
  type ComponentProps,
  Fragment,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from 'react'
import { HnButton } from '../button'
import { cx, flag, useControllable, useScrollable } from '../shared'
import { HnTable } from '../table'
import { type HnChartTexts, useChartTexts } from './chart-texts'
import { PATTERNS, createDrawing, toNumber } from './drawing'

/** How a chart draws its values. Bars compare amounts, and lines show a change over time. */
export type HnChartType = 'bar' | 'line'

/** Values that belong together, with one colour. */
export interface HnChartSeries {
  readonly label: string
  /** One value for each category, in the same order. Use null for a value that is not known. */
  readonly values: readonly (number | null)[]
}

/** Enough for every value, but without what is left over from calculating with fractions. */
const MOST_DIGITS: Intl.NumberFormatOptions = { maximumFractionDigits: 10 }

export interface HnChartProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** What the values are, such as "Loans per month". People see it above the chart. */
  label: string
  /** Whether the chart has bars or lines. */
  type?: HnChartType
  /** The names below the chart, from the start to the end. */
  categories: readonly string[]
  /** The values. With more than six series, two of them look the same. */
  series: readonly HnChartSeries[]
  /** How numbers look, such as `{ style: 'percent' }`. These are the options of `Intl`. */
  format?: Intl.NumberFormatOptions
  /** The language of the numbers, such as `fi-FI`. */
  locale?: string
  /** Whether people see the table, when the app decides. */
  tableOpen?: boolean
  /** Whether people see the table at first, when the app does not decide. */
  defaultTableOpen?: boolean
  /** Runs when people show or hide the table, also with the search of the browser. */
  onTableOpenChange?: (open: boolean) => void
  /** Built-in texts to replace in this component. The others stay the same. */
  texts?: Partial<HnChartTexts>
}

/**
 * Shows numbers as bars or lines, and in a table for people who cannot see the drawing or want
 * the exact values.
 */
export function HnChart({
  label,
  type = 'bar',
  categories,
  series,
  format,
  locale = 'en-US',
  tableOpen: tableOpenProp,
  defaultTableOpen = false,
  onTableOpenChange,
  texts,
  className,
  ...props
}: HnChartProps) {
  const id = useId()
  const allTexts = useChartTexts(texts)
  const area = useScrollable()
  // The index of the category under the pointer.
  const [active, setActive] = useState<number>()
  const [tableOpen, setTableOpen] = useControllable(
    tableOpenProp,
    defaultTableOpen,
    onTableOpenChange,
  )
  const drawing = useMemo(
    () => createDrawing(type, categories, series),
    [type, categories, series],
  )

  // Otherwise 1.2% and 0.0001 become 1% and 0. Compact numbers are rounded on purpose.
  const digits = format?.notation === 'compact' ? {} : MOST_DIGITS
  const numberFormat = new Intl.NumberFormat(locale, { ...digits, ...format })
  const text = (value: number | null | undefined) => {
    const number = toNumber(value)
    return number === null ? allTexts.noValue : numberFormat.format(number)
  }

  const patternId = (style: number) => `${id}-pattern-${style}`
  // The first series is plain.
  const pattern = (style: number) =>
    style > 1 ? `url(#${patternId(style)})` : undefined
  const activeCategory = active === undefined ? undefined : categories[active]

  return (
    <Collapsible.Root
      {...props}
      open={tableOpen}
      onOpenChange={(open) => setTableOpen(open)}
      data-slot="chart"
      className={cx('hn-chart', className)}
    >
      <figure className="hn-chart-figure">
        <figcaption className="hn-chart-label">{label}</figcaption>
        {series.length > 1 && (
          <ul className="hn-chart-legend" aria-hidden="true">
            {drawing.series.map((item, index) => (
              <li key={index} className="hn-chart-legend-item">
                <svg className="hn-chart-key" data-series={item.style}>
                  {type === 'bar' ? (
                    <Bar
                      className="hn-chart-bar-key"
                      pattern={pattern(item.style)}
                      width="100%"
                      height="100%"
                    />
                  ) : (
                    <>
                      <line
                        className="hn-chart-line-key"
                        x1="0"
                        x2="100%"
                        y1="50%"
                        y2="50%"
                      />
                      <svg x="50%" y="50%" overflow="visible">
                        <path className="hn-chart-shape" d={item.shape} />
                      </svg>
                    </>
                  )}
                </svg>
                {item.label}
              </li>
            ))}
          </ul>
        )}
        <div className="hn-chart-body">
          <div className="hn-chart-axis" aria-hidden="true">
            {drawing.ticks.map((tick) => (
              <span
                key={tick.value}
                className="hn-chart-tick"
                style={{ insetBlockStart: tick.fromTop }}
              >
                {numberFormat.format(tick.value)}
              </span>
            ))}
          </div>
          <div
            {...area.props}
            className="hn-chart-scroll"
            role={area.isScrollable ? 'region' : undefined}
            aria-label={area.isScrollable ? label : undefined}
          >
            <div
              className="hn-chart-fit"
              role="img"
              aria-label={`${label}. ${allTexts[type]}`}
              style={{ '--_categories': categories.length } as CSSProperties}
            >
              <svg
                className="hn-chart-drawing"
                onPointerLeave={({ pointerType }) => {
                  // A finger leaves the chart as soon as people lift it, before they have read
                  // the values.
                  if (pointerType !== 'touch') setActive(undefined)
                }}
              >
                <defs>
                  {PATTERNS.map((d, index) => (
                    <pattern
                      key={d}
                      id={patternId(index + 2)}
                      width="8"
                      height="8"
                      patternUnits="userSpaceOnUse"
                    >
                      <path className="hn-chart-pattern-line" d={d} />
                    </pattern>
                  ))}
                </defs>
                {drawing.bands.map((band, index) => (
                  <rect
                    key={index}
                    className="hn-chart-band"
                    height="100%"
                    data-active={flag(active === index)}
                    x={band.x}
                    width={band.width}
                    onPointerEnter={() => setActive(index)}
                  />
                ))}
                {drawing.ticks.map((tick) => (
                  <line
                    key={tick.value}
                    className="hn-chart-grid"
                    x1="0"
                    x2="100%"
                    y1={tick.fromTop}
                    y2={tick.fromTop}
                    data-zero={flag(tick.value === 0)}
                  />
                ))}
                {drawing.series.map((item, index) => (
                  <Fragment key={index}>
                    {type === 'bar'
                      ? item.bars.map((bar) => (
                          <Bar
                            key={bar.x}
                            className="hn-chart-bar"
                            pattern={pattern(item.style)}
                            data-series={item.style}
                            {...bar}
                          />
                        ))
                      : item.lines.map(({ from, to }) => (
                          <line
                            key={from.x}
                            className="hn-chart-line"
                            data-series={item.style}
                            x1={from.x}
                            y1={from.y}
                            x2={to.x}
                            y2={to.y}
                          />
                        ))}
                  </Fragment>
                ))}
                {/* After all lines, so that no line covers a point. */}
                {type === 'line' &&
                  drawing.series.map((item, index) => (
                    <Fragment key={index}>
                      {item.points.map((point) => (
                        <svg
                          key={point.x}
                          className="hn-chart-point"
                          overflow="visible"
                          data-series={item.style}
                          {...point}
                        >
                          <path className="hn-chart-shape" d={item.shape} />
                        </svg>
                      ))}
                    </Fragment>
                  ))}
              </svg>
              <div className="hn-chart-categories">
                {categories.map((category, index) => (
                  <span key={index} className="hn-chart-category">
                    {category}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="hn-chart-footer">
          {/* Only for a pointer. Everybody else has the table. */}
          <p className="hn-chart-values" aria-hidden="true">
            {active !== undefined && activeCategory !== undefined && (
              <>
                <strong>{activeCategory}</strong>
                {series.map((item, index) => (
                  <Fragment key={index}>
                    {' '}
                    <span>
                      {item.label} {text(item.values[active])}
                    </span>
                  </Fragment>
                ))}
              </>
            )}
          </p>
          <Collapsible.Trigger
            render={
              <HnButton
                type="button"
                size="small"
                variant="supplementary"
                iconEnd={<span className="hn-chart-icon" />}
              />
            }
            aria-controls={`${id}-table`}
          >
            {allTexts.table}
          </Collapsible.Trigger>
        </div>
      </figure>
      <Collapsible.Panel
        hiddenUntilFound
        id={`${id}-table`}
        className="hn-chart-table"
      >
        <HnTable dense variant="secondary" aria-label={label}>
          <table aria-label={label}>
            <thead>
              <tr>
                <td />
                {series.map((item, index) => (
                  <th key={index} scope="col" data-align="end">
                    {item.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {categories.map((category, row) => (
                <tr key={row}>
                  <th scope="row">{category}</th>
                  {series.map((item, index) => (
                    <td key={index} data-align="end">
                      {text(item.values[row])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </HnTable>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}

/** A bar, with its pattern on top of it. */
function Bar({
  className,
  pattern,
  'data-series': series,
  ...place
}: ComponentProps<'rect'> & {
  pattern: string | undefined
  'data-series'?: number
}): ReactNode {
  return (
    <>
      <rect className={className} data-series={series} {...place} />
      {pattern && (
        <rect className="hn-chart-pattern" fill={pattern} {...place} />
      )}
    </>
  )
}
