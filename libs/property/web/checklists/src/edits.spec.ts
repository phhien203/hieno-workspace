import type { ChecklistSection } from '@property/api-contract'
import { describe, expect, it } from 'vitest'
import {
  duplicateItem,
  moveItem,
  moveItemBy,
  moveSectionBy,
  newItem,
  newOption,
  toType,
} from './edits'
import { History } from './history'

const section = (id: string, ...items: string[]): ChecklistSection => ({
  id,
  title: id,
  buildingKinds: [],
  items: items.map((each) => ({ ...newItem(), id: each })),
})
const SECTIONS = [section('A', 'a1', 'a2'), section('B'), section('C', 'c1')]
const order = (sections: readonly ChecklistSection[]) =>
  sections.map(({ id, items }) => [id, ...items.map((each) => each.id)])

describe('moving a question', () => {
  it.each([
    ['a1', 1, [['A', 'a2', 'a1'], ['B'], ['C', 'c1']]],
    [
      'a2',
      1,
      [
        ['A', 'a1'],
        ['B', 'a2'],
        ['C', 'c1'],
      ],
    ],
    ['c1', -1, [['A', 'a1', 'a2'], ['B', 'c1'], ['C']]],
  ] as const)('takes %s by %i', (id, step, expected) => {
    expect(order(moveItemBy(SECTIONS, id, step))).toEqual(expected)
  })

  it('changes nothing at the ends, or when it is dropped in its place', () => {
    expect(moveItemBy(SECTIONS, 'a1', -1)).toBe(SECTIONS)
    expect(moveItemBy(SECTIONS, 'c1', 1)).toBe(SECTIONS)
    expect(moveItem(SECTIONS, 'a2', 'A', 1)).toBe(SECTIONS)
  })
})

it('moves sections, but not past the ends', () => {
  expect(order(moveSectionBy(SECTIONS, 'A', 1)).map(([id]) => id)).toEqual([
    'B',
    'A',
    'C',
  ])
  expect(moveSectionBy(SECTIONS, 'A', -1)).toBe(SECTIONS)
})

it('gives a copy its own ids', () => {
  const [first] = SECTIONS[0].items
  const item = { ...first, options: [newOption()] }
  const sections = [{ ...SECTIONS[0], items: [item, SECTIONS[0].items[1]] }]
  const { copy, sections: after } = duplicateItem(sections, item)

  expect(order(after)).toEqual([['A', 'a1', copy.id, 'a2']])
  expect(copy.id).not.toBe('a1')
  expect(copy.options[0].id).not.toBe(item.options[0].id)
})

it('empties what another type does not have', () => {
  const number = { ...newItem(), type: 'number' as const, unit: 'bar', min: 1 }
  const choice = { ...number, ...toType(number, 'choice') }
  expect(choice).toMatchObject({ unit: '', min: null })
  expect(choice.options).toHaveLength(2)
  expect(toType(choice, 'several').options).toBe(choice.options)
  expect(toType(choice, 'text').options).toEqual([])
})

describe('History', () => {
  it('goes back and forward', () => {
    const history = new History('a')
    history.change('b')
    history.change('c')
    history.undo()
    history.undo()
    expect(history.value()).toBe('a')
    expect(history.canUndo()).toBe(false)

    history.redo()
    expect(history.value()).toBe('b')
    history.change('d')
    expect(history.canRedo()).toBe(false)
  })

  it('takes changes of the same group as one step', () => {
    const history = new History('')
    for (const text of ['R', 'Ro', 'Roof']) history.change(text, 'title')
    history.change('Roof!', 'other')
    history.undo()
    expect(history.value()).toBe('Roof')
    history.undo()
    expect(history.value()).toBe('')
  })
})
