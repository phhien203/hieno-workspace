import { fireEvent, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { HnChart, type HnChartProps, HnChartTextsProvider } from './index'

function Loans(props: Partial<HnChartProps>) {
  return (
    <HnChart
      label="Loans"
      categories={['January', 'February']}
      series={[
        { label: 'Books', values: [40, 100] },
        { label: 'Films', values: [20, null] },
      ]}
      {...props}
    />
  )
}

const all = (selector: string) => [...document.querySelectorAll(selector)]
const texts = (selector: string) =>
  all(selector).map(({ textContent }) => textContent)
const attributes = (selector: string, ...names: string[]) =>
  all(selector).map((element) =>
    names.map((name) => element.getAttribute(name)),
  )
const ticks = () => texts('.hn-chart-tick')

describe('HnChart', () => {
  it('is a figure with one named image', () => {
    render(<Loans className="mine" />)
    expect(texts('.hn-chart.mine > figure > figcaption')).toEqual(['Loans'])
    expect(screen.getByRole('img', { name: 'Loans. Bar chart' })).toBeTruthy()
    expect(texts('.hn-chart-category')).toEqual(['January', 'February'])
  })

  it('has the same values in a table, which a button opens', async () => {
    const changed = vi.fn()
    render(<Loans onTableOpenChange={changed} />)
    const button = screen.getByRole('button')
    const table = document.getElementById(
      button.getAttribute('aria-controls') ?? '',
    )
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(table?.getAttribute('hidden')).toBe('until-found')

    await userEvent.click(button)
    expect(changed).toHaveBeenCalledExactlyOnceWith(true)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(table?.hasAttribute('hidden')).toBe(false)
    const rows = [...(table?.querySelectorAll('tr') ?? [])].map((row) =>
      [...row.children].map((cell) => cell.textContent),
    )
    expect(rows).toEqual([
      ['', 'Books', 'Films'],
      ['January', '40', '20'],
      ['February', '100', 'No value'],
    ])
  })

  it('draws bars from zero, next to each other', () => {
    render(<Loans />)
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

  it('draws negative bars below zero', () => {
    render(<Loans series={[{ label: 'Change', values: [-10, 10] }]} />)
    expect(ticks()).toEqual(['-10', '-5', '0', '5', '10'])
    expect(attributes('.hn-chart-bar', 'y', 'height')).toEqual([
      ['50%', '50%'],
      ['0%', '50%'],
    ])
  })

  it('draws lines with a point for each value, and a gap without one', () => {
    render(
      <Loans
        type="line"
        categories={['1', '2', '3', '4']}
        series={[{ label: 'Degrees', values: [20, 21, null, 24] }]}
      />,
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

  it('tells series apart without colour', () => {
    const series = ['A', 'B', 'C', 'D', 'E', 'F'].map((label) => ({
      label,
      values: [1],
    }))
    const { rerender } = render(<Loans categories={['1']} series={series} />)
    const patterns = attributes('.hn-chart-legend .hn-chart-pattern', 'fill')
    // The first one is plain.
    expect(new Set(patterns.flat()).size).toBe(5)
    for (const [fill] of patterns) {
      const id = fill?.match(/^url\(#(.+)\)$/)?.[1]
      expect(document.getElementById(id ?? '')).toBeTruthy()
    }

    rerender(<Loans type="line" categories={['1']} series={series} />)
    const shapes = attributes('.hn-chart-legend path', 'd').flat()
    expect(new Set(shapes).size).toBe(6)
    expect(attributes('.hn-chart-point path', 'd').flat()).toEqual(shapes)
  })

  it('has a legend only for several series', () => {
    const { rerender } = render(<Loans />)
    expect(texts('.hn-chart-legend li')).toEqual(['Books', 'Films'])
    rerender(<Loans series={[{ label: 'Books', values: [1, 2] }]} />)
    expect(texts('.hn-chart-legend li')).toEqual([])
  })

  it('shows the values of the category under the pointer', () => {
    render(<Loans />)
    const values = () => texts('.hn-chart-values')[0]
    expect(values()).toBe('')
    fireEvent.pointerEnter(all('.hn-chart-band')[1] as Element)
    expect(values()).toBe('February Books 100 Films No value')
    fireEvent.pointerLeave(all('.hn-chart-drawing')[0] as Element)
    expect(values()).toBe('')
  })

  it('formats numbers in the language of the app, and does not round them', () => {
    const cells = () => texts('tbody td')
    const { rerender } = render(
      <Loans
        format={{ style: 'percent' }}
        series={[{ label: 'Share', values: [0.012, 0.018] }]}
      />,
    )
    expect(ticks()).toEqual(['0%', '0.5%', '1%', '1.5%', '2%'])
    expect(cells()).toEqual(['1.2%', '1.8%'])

    rerender(
      <Loans
        locale="de-DE"
        series={[{ label: 'Share', values: [0.0001, 0.1 + 0.2] }]}
      />,
    )
    expect(cells()).toEqual(['0,0001', '0,3'])

    // Whole numbers, such as people, have no fractions on the axis.
    rerender(<Loans series={[{ label: 'Books', values: [1, 2] }]} />)
    expect(ticks()).toEqual(['0', '1', '2'])
  })

  it('takes data without values, or with values that are close to each other', () => {
    const { rerender } = render(<Loans series={[]} />)
    expect(ticks()).toEqual(['0', '1'])

    rerender(
      <Loans type="line" series={[{ label: 'Books', values: [7, 7] }]} />,
    )
    expect(ticks()).toEqual(['6', '7', '8'])

    rerender(
      <Loans
        type="line"
        series={[{ label: 'Bytes', values: [1e12, 1e12 + 4] }]}
      />,
    )
    expect(ticks()).toHaveLength(5)
    expect(attributes('.hn-chart-point', 'y')).toEqual([['100%'], ['0%']])

    for (const value of [12345678901, 1e20, -1e20]) {
      rerender(
        <Loans
          type="line"
          series={[{ label: 'Bytes', values: [value, value] }]}
        />,
      )
      const y = Number.parseFloat(
        attributes('.hn-chart-point', 'y')[0]?.[0] ?? '',
      )
      expect(y).toBeGreaterThan(0)
      expect(y).toBeLessThan(100)
    }
  })

  it('takes texts from a shared provider', () => {
    render(
      <HnChartTextsProvider texts={{ table: 'Luvut taulukkona' }}>
        <Loans />
      </HnChartTextsProvider>,
    )
    expect(texts('button')).toEqual(['Luvut taulukkona'])
  })

  it('draws everything on the server', () => {
    const html = renderToString(<Loans />)
    expect(html.match(/class="hn-chart-bar"/g)).toHaveLength(3)
    expect(html).toContain('No value')
  })
})
