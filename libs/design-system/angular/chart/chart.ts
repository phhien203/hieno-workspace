import {
  ChangeDetectionStrategy,
  Component,
  LOCALE_ID,
  ViewEncapsulation,
  computed,
  inject,
  input,
  model,
  signal,
} from '@angular/core'
import { HnButton } from '@hieno/angular/button'
import { HnScrollable } from '@hieno/angular/shared'
import { HnTable } from '@hieno/angular/table'
import { HN_CHART_TEXTS, type HnChartTexts } from './chart-texts'
import { createScale, round } from './scale'

/** How a chart draws its values. Bars compare amounts, and lines show a change over time. */
export type HnChartType = 'bar' | 'line'

/** Values that belong together, with one colour. */
export interface HnChartSeries {
  readonly label: string
  /** One value for each category, in the same order. Use null for a value that is not known. */
  readonly values: readonly (number | null)[]
}

/** How many colours, patterns and shapes there are. */
const STYLES = 6
/** How much of a category its bars fill. The rest is the space between categories. */
const FILLED = 0.8

/** Enough for every value, but without what is left over from calculating with fractions. */
const MOST_DIGITS: Intl.NumberFormatOptions = { maximumFractionDigits: 10 }

/** The points of the lines, with the centre at 0. Each series has another shape. */
const SHAPES = [
  'M-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0z',
  'M-5-5h10v10h-10z',
  'M0-6 6 5h-12z',
  'M0-7 7 0 0 7-7 0z',
  'M0 6-6-5h12z',
  'M-6-2h4v-4h4v4h4v4h-4v4h-4v-4h-4z',
]

/** The lines on top of the bars, in a square of 8 by 8. The bars of the first series have none. */
const PATTERNS = [
  'M-2 2 2-2M0 8 8 0M6 10l4-4',
  'M2 2h2v2h-2zM6 6h2v2h-2z',
  'M0 4h8',
  'M4 0v8',
  'M0 0 8 8M0 8 8 0',
]

let nextId = 0

/**
 * Shows numbers as bars or lines, and in a table for people who cannot see the drawing or want
 * the exact values.
 *
 * @import import { HnChart, type HnChartSeries } from '@hieno/angular/chart'
 */
@Component({
  selector: 'hn-chart',
  imports: [HnButton, HnScrollable, HnTable],
  template: `
    <figure class="hn-chart-figure">
      <figcaption class="hn-chart-label">{{ label() }}</figcaption>
      @if (series().length > 1) {
        <ul class="hn-chart-legend" aria-hidden="true">
          @for (item of drawing().series; track $index) {
            <li class="hn-chart-legend-item">
              <svg class="hn-chart-key" [attr.data-series]="item.style">
                @if (type() === 'bar') {
                  <rect class="hn-chart-bar-key" width="100%" height="100%" />
                  @if (item.pattern; as pattern) {
                    <rect
                      class="hn-chart-pattern"
                      width="100%"
                      height="100%"
                      [attr.fill]="pattern"
                    />
                  }
                } @else {
                  <line
                    class="hn-chart-line-key"
                    x1="0"
                    x2="100%"
                    y1="50%"
                    y2="50%"
                  />
                  <svg x="50%" y="50%" overflow="visible">
                    <path class="hn-chart-shape" [attr.d]="item.shape" />
                  </svg>
                }
              </svg>
              {{ item.label }}
            </li>
          }
        </ul>
      }
      <div class="hn-chart-body">
        <div class="hn-chart-axis" aria-hidden="true">
          @for (tick of drawing().ticks; track tick.value) {
            <span
              class="hn-chart-tick"
              [style.inset-block-start.%]="tick.fromTop"
              >{{ tick.text }}</span
            >
          }
        </div>
        <div
          #area="hnScrollable"
          hnScrollable
          class="hn-chart-scroll"
          [attr.role]="area.isScrollable() ? 'region' : null"
          [attr.aria-label]="area.isScrollable() ? label() : null"
        >
          <div
            class="hn-chart-fit"
            role="img"
            [attr.aria-label]="label() + '. ' + allTexts()[type()]"
            [style.--_categories]="categories().length"
          >
            <svg class="hn-chart-drawing" (pointerleave)="onLeave($event)">
              <defs>
                @for (pattern of patterns; track pattern.id) {
                  <pattern
                    width="8"
                    height="8"
                    patternUnits="userSpaceOnUse"
                    [attr.id]="pattern.id"
                  >
                    <path class="hn-chart-pattern-line" [attr.d]="pattern.d" />
                  </pattern>
                }
              </defs>
              @for (band of drawing().bands; track $index) {
                <rect
                  class="hn-chart-band"
                  height="100%"
                  [attr.data-active]="active() === $index ? '' : null"
                  [attr.x]="band.x"
                  [attr.width]="band.width"
                  (pointerenter)="active.set($index)"
                />
              }
              @for (tick of drawing().ticks; track tick.value) {
                <line
                  class="hn-chart-grid"
                  x1="0"
                  x2="100%"
                  [attr.data-zero]="tick.value === 0 ? '' : null"
                  [attr.y1]="tick.fromTop + '%'"
                  [attr.y2]="tick.fromTop + '%'"
                />
              }
              @for (item of drawing().series; track $index) {
                @if (type() === 'bar') {
                  @for (bar of item.bars; track $index) {
                    <rect
                      class="hn-chart-bar"
                      [attr.data-series]="item.style"
                      [attr.x]="bar.x"
                      [attr.y]="bar.y"
                      [attr.width]="bar.width"
                      [attr.height]="bar.height"
                    />
                    @if (item.pattern; as pattern) {
                      <rect
                        class="hn-chart-pattern"
                        [attr.fill]="pattern"
                        [attr.x]="bar.x"
                        [attr.y]="bar.y"
                        [attr.width]="bar.width"
                        [attr.height]="bar.height"
                      />
                    }
                  }
                } @else {
                  @for (line of item.lines; track $index) {
                    <line
                      class="hn-chart-line"
                      [attr.data-series]="item.style"
                      [attr.x1]="line.from.x"
                      [attr.y1]="line.from.y"
                      [attr.x2]="line.to.x"
                      [attr.y2]="line.to.y"
                    />
                  }
                }
              }
              @if (type() === 'line') {
                <!-- After all lines, so that no line covers a point. -->
                @for (item of drawing().series; track $index) {
                  @for (point of item.points; track $index) {
                    <svg
                      class="hn-chart-point"
                      overflow="visible"
                      [attr.data-series]="item.style"
                      [attr.x]="point.x"
                      [attr.y]="point.y"
                    >
                      <path class="hn-chart-shape" [attr.d]="item.shape" />
                    </svg>
                  }
                }
              }
            </svg>
            <div class="hn-chart-categories">
              @for (category of categories(); track $index) {
                <span class="hn-chart-category">{{ category }}</span>
              }
            </div>
          </div>
        </div>
      </div>
      <div class="hn-chart-footer">
        <!-- Only for a pointer. Everybody else has the table. -->
        <p class="hn-chart-values" aria-hidden="true">
          @if (activeValues(); as values) {
            <strong>{{ values.category }}</strong>
            @for (item of values.items; track $index) {
              &ngsp;<span>{{ item.label }} {{ item.text }}</span>
            }
          }
        </p>
        <button
          hnButton
          type="button"
          size="small"
          variant="supplementary"
          [attr.aria-controls]="tableId"
          [attr.aria-expanded]="tableOpen()"
          (click)="tableOpen.set(!tableOpen())"
        >
          {{ allTexts().table }}
          <span hnIconEnd class="hn-chart-icon"></span>
        </button>
      </div>
    </figure>
    <div
      class="hn-chart-table"
      [id]="tableId"
      [attr.hidden]="tableOpen() ? null : 'until-found'"
      (beforematch)="tableOpen.set(true)"
    >
      <hn-table dense variant="secondary" [aria-label]="label()">
        <table [attr.aria-label]="label()">
          <thead>
            <tr>
              <td></td>
              @for (item of series(); track $index) {
                <th scope="col" data-align="end">{{ item.label }}</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (category of categories(); track $index; let row = $index) {
              <tr>
                <th scope="row">{{ category }}</th>
                @for (item of series(); track $index) {
                  <td data-align="end">
                    {{ text(item.values[row]) }}
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </hn-table>
    </div>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/chart.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-chart' },
})
export class HnChart {
  private readonly locale = inject(LOCALE_ID)
  private readonly sharedTexts = inject(HN_CHART_TEXTS)
  private readonly id = `hn-chart-${nextId++}`
  protected readonly tableId = `${this.id}-table`
  protected readonly patterns = PATTERNS.map((d, index) => ({
    d,
    id: `${this.id}-pattern-${index + 2}`,
  }))

  /** What the values are, such as "Loans per month". People see it above the chart. */
  readonly label = input.required<string>()

  /** Whether the chart has bars or lines. */
  readonly type = input<HnChartType>('bar')

  /** The names below the chart, from the start to the end. */
  readonly categories = input.required<readonly string[]>()

  /** The values. With more than six series, two of them look the same. */
  readonly series = input.required<readonly HnChartSeries[]>()

  /** How numbers look, such as `{ style: 'percent' }`. These are the options of `Intl`. */
  readonly format = input<Intl.NumberFormatOptions>({})

  /** Whether people see the table. Use `[(tableOpen)]` to follow it. */
  readonly tableOpen = model(false)

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnChartTexts>>({})

  protected readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))

  /** The index of the category under the pointer. */
  protected readonly active = signal<number | null>(null)
  protected readonly activeValues = computed(() => {
    const index = this.active()
    const category = index === null ? undefined : this.categories()[index]
    if (index === null || category === undefined) return null
    return {
      category,
      items: this.series().map(({ label, values }) => ({
        label,
        text: this.text(values[index]),
      })),
    }
  })

  private readonly numberFormat = computed(() => {
    const format = this.format()
    // Otherwise 1.2% and 0.0001 become 1% and 0. Compact numbers are rounded on purpose.
    const digits = format.notation === 'compact' ? {} : MOST_DIGITS
    return new Intl.NumberFormat(this.locale, { ...digits, ...format })
  })

  // All places are percentages, so the server can draw the chart without knowing its size.
  protected readonly drawing = computed(() => {
    const count = this.categories().length
    // A value without a category has no place.
    const series = this.series().map(({ label, values }) => ({
      label,
      values: this.categories().map((_, index) => toNumber(values[index])),
    }))
    const numbers = series
      .flatMap(({ values }) => values)
      .filter((value) => value !== null)
    const scale = createScale(numbers, this.type() === 'bar')
    const band = 100 / count
    const bar = (band * FILLED) / series.length
    const zero = scale.fromTop(0)

    return {
      ticks: scale.ticks.map((value) => ({
        value,
        text: this.numberFormat().format(value),
        fromTop: scale.fromTop(value),
      })),
      bands: this.categories().map((_, index) => ({
        x: percent(index * band),
        width: percent(band),
      })),
      series: series.map(({ label, values }, seriesIndex) => {
        const style = seriesIndex % STYLES
        const points = values.map((value, index) =>
          value === null
            ? null
            : {
                x: percent((index + 0.5) * band),
                y: percent(scale.fromTop(value)),
              },
        )
        return {
          label,
          style: style + 1,
          shape: SHAPES[style],
          pattern: style > 0 ? `url(#${this.patterns[style - 1]?.id})` : null,
          bars: values.flatMap((value, index) => {
            if (value === null) return []
            const top = scale.fromTop(value)
            const start = (index + (1 - FILLED) / 2) * band
            return {
              x: percent(start + seriesIndex * bar),
              y: percent(Math.min(top, zero)),
              width: percent(bar),
              height: percent(Math.abs(top - zero)),
            }
          }),
          points: points.filter((point) => point !== null),
          lines: points.flatMap((to, index) => {
            const from = points[index - 1]
            return from && to ? [{ from, to }] : []
          }),
        }
      }),
    }
  })

  protected text(value: number | null | undefined): string {
    const number = toNumber(value)
    return number === null
      ? this.allTexts().noValue
      : this.numberFormat().format(number)
  }

  protected onLeave(event: Event) {
    // A finger leaves the chart as soon as people lift it, before they have read the values.
    if ((event as PointerEvent).pointerType !== 'touch') this.active.set(null)
  }
}

const percent = (value: number) => `${round(value)}%`

function toNumber(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}
