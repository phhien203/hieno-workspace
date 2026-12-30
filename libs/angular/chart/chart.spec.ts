import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import {
  HnChart,
  type HnChartSeries,
  type HnChartType,
  hnProvideChartTexts,
} from './index'

@Component({
  imports: [HnChart],
  template: `
    <hn-chart
      label="Loans"
      [categories]="categories()"
      [format]="format()"
      [series]="series()"
      [type]="type()"
      [(tableOpen)]="tableOpen"
    />
  `,
})
class Host {
  readonly type = signal<HnChartType>('bar')
  readonly categories = signal(['January', 'February'])
  readonly series = signal<HnChartSeries[]>([
    { label: 'Books', values: [40, 100] },
    { label: 'Films', values: [20, null] },
  ])
  readonly format = signal<Intl.NumberFormatOptions>({})
  readonly tableOpen = signal(false)
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  const all = (selector: string) => [
    ...host.querySelectorAll<HTMLElement>(selector),
  ]
  const texts = (selector: string) =>
    all(selector).map((element) => element.textContent?.trim())
  const attributes = (selector: string, ...names: string[]) =>
    all(selector).map((element) =>
      names.map((name) => element.getAttribute(name)),
    )
  return {
    all,
    app: fixture.componentInstance,
    attributes,
    host,
    render: () => fixture.whenStable(),
    texts,
    ticks: () => texts('.hn-chart-tick'),
  }
}

describe('HnChart', () => {
  it('is a figure with one named image', async () => {
    const { host, texts } = await setup()

    expect(texts('figure > figcaption')).toEqual(['Loans'])
    const image = host.querySelector('[role=img]')
    expect(image?.getAttribute('aria-label')).toBe('Loans. Bar chart')
    expect(texts('.hn-chart-category')).toEqual(['January', 'February'])
  })

  it('has the same values in a table, which a button opens', async () => {
    const { app, host, render } = await setup()
    const button = host.querySelector('button') as HTMLButtonElement
    const table = host.querySelector(
      `[id="${button.getAttribute('aria-controls')}"]`,
    )
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(table?.getAttribute('hidden')).toBe('until-found')

    button.click()
    await render()
    expect(app.tableOpen()).toBe(true)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(table?.hasAttribute('hidden')).toBe(false)
    const rows = [...(table?.querySelectorAll('tr') ?? [])].map((row) =>
      [...row.children].map((cell) => cell.textContent?.trim()),
    )
    expect(rows).toEqual([
      ['', 'Books', 'Films'],
      ['January', '40', '20'],
      ['February', '100', 'No value'],
    ])
  })

  it('draws bars from zero, next to each other', async () => {
    const { attributes, ticks } = await setup()

    expect(ticks()).toEqual(['0', '20', '40', '60', '80', '100'])
    // Each month is half of the width, and its bars fill 80% of that.
    expect(
      attributes('.hn-chart-bar', 'data-series', 'x', 'width', 'y', 'height'),
    ).toEqual([
      ['1', '5%', '20%', '60%', '40%'],
      ['1', '55%', '20%', '0%', '100%'],
      ['2', '25%', '20%', '80%', '20%'],
    ])
  })

  it('draws negative bars below zero', async () => {
    const { app, attributes, render, ticks } = await setup()
    app.series.set([{ label: 'Change', values: [-10, 10] }])
    await render()

    expect(ticks()).toEqual(['-10', '-5', '0', '5', '10'])
    expect(attributes('.hn-chart-bar', 'y', 'height')).toEqual([
      ['50%', '50%'],
      ['0%', '50%'],
    ])
  })

  it('draws lines with a point for each value, and a gap without one', async () => {
    const { app, attributes, host, render, ticks } = await setup()
    app.type.set('line')
    app.categories.set(['1', '2', '3', '4'])
    app.series.set([{ label: 'Degrees', values: [20, 21, null, 24] }])
    await render()

    expect(host.querySelector('[role=img]')?.getAttribute('aria-label')).toBe(
      'Loans. Line chart',
    )
    // A line shows a change, so it does not have to start at zero.
    expect(ticks()).toEqual(['20', '21', '22', '23', '24'])
    expect(attributes('.hn-chart-line', 'x1', 'y1', 'x2', 'y2')).toEqual([
      ['12.5%', '100%', '37.5%', '75%'],
    ])
    expect(attributes('.hn-chart-point', 'x', 'y')).toEqual([
      ['12.5%', '100%'],
      ['37.5%', '75%'],
      ['87.5%', '0%'],
    ])
  })

  it('tells series apart without colour', async () => {
    const { all, app, attributes, render } = await setup()
    const names = ['A', 'B', 'C', 'D', 'E', 'F']
    app.categories.set(['1'])
    app.series.set(names.map((label) => ({ label, values: [1] })))
    await render()
    const patterns = attributes('.hn-chart-legend .hn-chart-pattern', 'fill')
    // The first one is plain.
    expect(new Set(patterns.flat()).size).toBe(5)
    for (const [fill] of patterns) {
      const id = fill?.match(/^url\(#(.+)\)$/)?.[1]
      expect(
        document.getElementById(id ?? '') ?? all(`[id="${id}"]`)[0],
      ).toBeTruthy()
    }

    app.type.set('line')
    await render()
    const shapes = attributes('.hn-chart-legend path', 'd').flat()
    expect(new Set(shapes).size).toBe(6)
    expect(attributes('.hn-chart-point path', 'd').flat()).toEqual(shapes)
  })

  it('has a legend only for several series', async () => {
    const { app, render, texts } = await setup()
    expect(texts('.hn-chart-legend li')).toEqual(['Books', 'Films'])

    app.series.set([{ label: 'Books', values: [1, 2] }])
    await render()
    expect(texts('.hn-chart-legend li')).toEqual([])
  })

  it('shows the values of the category under the pointer', async () => {
    const { all, render, texts } = await setup()
    const values = () => texts('.hn-chart-values')[0]?.replace(/\s+/g, ' ')
    expect(values()).toBe('')

    all('.hn-chart-band')[1]?.dispatchEvent(new Event('pointerenter'))
    await render()
    expect(values()).toBe('February Books 100 Films No value')

    all('.hn-chart-drawing')[0]?.dispatchEvent(new Event('pointerleave'))
    await render()
    expect(values()).toBe('')
  })

  it('formats numbers, and shows only whole numbers for whole values', async () => {
    const { app, render, ticks } = await setup()
    app.series.set([{ label: 'Books', values: [1, 2] }])
    await render()
    expect(ticks()).toEqual(['0', '1', '2'])

    app.series.set([{ label: 'Share', values: [0.1, 0.3] }])
    app.format.set({ style: 'percent' })
    await render()
    expect(ticks()).toEqual(['0%', '10%', '20%', '30%'])
  })

  it('does not round values, unless the app wants that', async () => {
    const { app, render, texts, ticks } = await setup()
    const cells = () => texts('tbody td')
    app.series.set([{ label: 'Share', values: [0.012, 0.018] }])
    app.format.set({ style: 'percent' })
    await render()
    expect(ticks()).toEqual(['0%', '0.5%', '1%', '1.5%', '2%'])
    expect(cells()).toEqual(['1.2%', '1.8%'])

    app.format.set({ style: 'percent', maximumFractionDigits: 0 })
    await render()
    expect(cells()).toEqual(['1%', '2%'])

    app.series.set([{ label: 'Share', values: [0.0001, 0.1 + 0.2] }])
    app.format.set({})
    await render()
    expect(cells()).toEqual(['0.0001', '0.3'])
  })

  it('takes data without values, or with only one value', async () => {
    const { app, render, ticks } = await setup()
    app.series.set([])
    await render()
    expect(ticks()).toEqual(['0', '1'])

    app.type.set('line')
    app.series.set([{ label: 'Books', values: [7, 7] }])
    await render()
    expect(ticks()).toEqual(['6', '7', '8'])
  })

  it('takes very large values that are close to each other', async () => {
    const { app, attributes, render, ticks } = await setup()
    app.type.set('line')
    app.series.set([{ label: 'Bytes', values: [1e12, 1e12 + 4] }])
    await render()
    expect(ticks()).toHaveLength(5)
    expect(attributes('.hn-chart-point', 'y')).toEqual([['100%'], ['0%']])

    for (const value of [12345678901, 1e20, -1e20]) {
      app.series.set([{ label: 'Bytes', values: [value, value] }])
      await render()
      const [[y = ''] = []] = attributes('.hn-chart-point', 'y')
      expect(Number.parseFloat(y ?? '')).toBeGreaterThan(0)
      expect(Number.parseFloat(y ?? '')).toBeLessThan(100)
    }
  })

  it('takes texts from a shared provider', async () => {
    TestBed.configureTestingModule({
      providers: [hnProvideChartTexts({ table: 'Luvut taulukkona' })],
    })
    const { texts } = await setup()
    expect(texts('button')).toEqual(['Luvut taulukkona'])
  })
})
