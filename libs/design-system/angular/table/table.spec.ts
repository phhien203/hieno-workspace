import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import {
  HnTable,
  HnTableCaption,
  HnTableSelect,
  HnTableSelectAll,
  type HnTableSort,
  HnTableSortHeader,
  type HnTableTexts,
  type HnTableVariant,
  hnProvideTableTexts,
} from './index'

interface Library {
  readonly id: string
  readonly name: string
  readonly closed?: boolean
}

const PAGES: Library[][] = [
  [
    { id: 'a', name: 'Central' },
    { id: 'b', name: 'North' },
  ],
  [
    { id: 'c', name: 'South' },
    { id: 'd', name: 'West', closed: true },
  ],
]

@Component({
  imports: [
    HnTable,
    HnTableCaption,
    HnTableSelect,
    HnTableSelectAll,
    HnTableSortHeader,
  ],
  template: `
    <hn-table
      [variant]="variant()"
      [dense]="dense()"
      [texts]="texts()"
      [(sort)]="sort"
      [(selection)]="selection"
    >
      <table>
        <caption hnTableCaption>
          Libraries
        </caption>
        <thead>
          <tr>
            <th hnTableSelectAll></th>
            <th hnTableSortHeader="name">Name</th>
            <th hnTableSortHeader="visits">Visits</th>
          </tr>
        </thead>
        <tbody>
          @for (row of rows(); track row.id) {
            <tr>
              <td
                [hnTableSelect]="row.id"
                [rowName]="row.name"
                [disabled]="row.closed ?? false"
              ></td>
              <th scope="row">{{ row.name }}</th>
              <td>1</td>
            </tr>
          }
        </tbody>
      </table>
    </hn-table>
  `,
})
class Host {
  readonly variant = signal<HnTableVariant>('primary')
  readonly dense = signal(false)
  readonly texts = signal<Partial<HnTableTexts>>({})
  readonly sort = signal<HnTableSort | undefined>(undefined)
  readonly selection = signal<readonly string[]>([])
  readonly rows = signal(PAGES[0] ?? [])
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  const box = (name: string) => {
    const found = host.querySelector<HTMLInputElement>(
      `input[aria-label="${name}"]`,
    )
    if (!found) throw new Error(`There is no checkbox "${name}"`)
    return found
  }
  return {
    app: fixture.componentInstance,
    box,
    fixture,
    headers: [
      ...host.querySelectorAll<HTMLElement>('th[hnTableSortHeader]'),
    ] as [HTMLElement, HTMLElement],
    host,
    press: async (element: HTMLElement | null) => {
      element?.click()
      await fixture.whenStable()
    },
    table: host.querySelector('hn-table') as HTMLElement,
  }
}

const ALL = 'Select every row on this page'

describe('HnTable', () => {
  it('keeps the native table, and passes its inputs to the styles', async () => {
    const { app, fixture, table } = await setup()
    expect(table.querySelector('table > caption')?.textContent?.trim()).toBe(
      'Libraries',
    )
    expect(table.dataset['variant']).toBe('primary')
    expect(table.hasAttribute('data-dense')).toBe(false)

    app.variant.set('secondary')
    app.dense.set(true)
    await fixture.whenStable()
    expect(table.dataset['variant']).toBe('secondary')
    expect(table.hasAttribute('data-dense')).toBe(true)
  })

  it('reports how to sort, and leaves the rows to the app', async () => {
    const { app, headers, host, press } = await setup()
    const [name, visits] = headers
    const button = name.querySelector('button')
    expect(name.getAttribute('scope')).toBe('col')
    expect(button?.textContent?.trim()).toBe('Name')
    expect(name.hasAttribute('aria-sort')).toBe(false)

    await press(button)
    expect(app.sort()).toEqual({ column: 'name', order: 'ascending' })
    expect(name.getAttribute('aria-sort')).toBe('ascending')

    await press(button)
    expect(app.sort()).toEqual({ column: 'name', order: 'descending' })
    expect(name.getAttribute('aria-sort')).toBe('descending')
    expect(
      [...host.querySelectorAll('tbody th')].map((cell) => cell.textContent),
    ).toEqual(['Central', 'North'])

    await press(visits.querySelector('button'))
    expect(app.sort()).toEqual({ column: 'visits', order: 'ascending' })
    expect(name.hasAttribute('aria-sort')).toBe(false)
  })

  it('selects one row', async () => {
    const { app, box, press } = await setup()

    await press(box('Select North'))
    expect(app.selection()).toEqual(['b'])
    expect(box(ALL).indeterminate).toBe(true)
    expect(box(ALL).checked).toBe(false)

    await press(box('Select North'))
    expect(app.selection()).toEqual([])
    expect(box(ALL).indeterminate).toBe(false)
  })

  it('selects every row of the page, and none', async () => {
    const { app, box, press } = await setup()
    await press(box('Select North'))

    await press(box(ALL))
    expect(app.selection()).toEqual(['b', 'a'])
    expect(box(ALL).checked).toBe(true)
    expect(box(ALL).indeterminate).toBe(false)
    expect(box('Select Central').checked).toBe(true)

    await press(box(ALL))
    expect(app.selection()).toEqual([])
    expect(box('Select Central').checked).toBe(false)
  })

  it('keeps the selection of other pages', async () => {
    const { app, box, fixture, press } = await setup()
    await press(box(ALL))
    app.rows.set(PAGES[1] ?? [])
    await fixture.whenStable()
    expect(box(ALL).checked).toBe(false)
    expect(box(ALL).indeterminate).toBe(false)

    await press(box(ALL))
    expect(app.selection()).toEqual(['a', 'b', 'c'])
    await press(box(ALL))
    expect(app.selection()).toEqual(['a', 'b'])

    app.rows.set(PAGES[0] ?? [])
    await fixture.whenStable()
    expect(box('Select Central').checked).toBe(true)
  })

  it('leaves out rows that people cannot select', async () => {
    const { app, box, fixture, press } = await setup()
    app.rows.set(PAGES[1] ?? [])
    await fixture.whenStable()
    expect(box('Select West').disabled).toBe(true)

    await press(box(ALL))
    expect(app.selection()).toEqual(['c'])
    expect(box(ALL).checked).toBe(true)

    app.rows.set([])
    await fixture.whenStable()
    expect(box(ALL).disabled).toBe(true)
    expect(box(ALL).checked).toBe(false)
  })

  it('uses the texts of the app', async () => {
    TestBed.configureTestingModule({
      providers: [
        hnProvideTableTexts({
          selectAll: 'Valitse kaikki',
          selectRow: (name) => `Valitse ${name}`,
        }),
      ],
    })
    const { app, box, fixture } = await setup()

    expect(box('Valitse kaikki')).toBeTruthy()
    expect(box('Valitse North')).toBeTruthy()

    app.texts.set({ selectAll: 'Valitse kirjastot' })
    await fixture.whenStable()
    expect(box('Valitse kirjastot')).toBeTruthy()
    expect(box('Valitse North')).toBeTruthy()
  })
})
