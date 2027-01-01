import type {
  BuildingKind,
  ChecklistItem,
  ChecklistSection,
} from '@property/api-contract'
import { describe, expect, it } from 'vitest'
import {
  changesBetween,
  countAnswers,
  findProblems,
  formatAnswer,
  isComplete,
  isFault,
  joinAnswer,
  problemWithAnswer,
  sectionsFor,
  visibleSections,
  withoutHidden,
} from './index.ts'

function item(id: string, change: Partial<ChecklistItem> = {}): ChecklistItem {
  return {
    id,
    question: `Question ${id}`,
    help: '',
    type: 'check',
    isRequired: true,
    severity: 'minor',
    options: [],
    unit: '',
    min: null,
    max: null,
    askWhen: null,
    ...change,
  }
}

const section = (
  items: ChecklistItem[],
  buildingKinds: BuildingKind[] = [],
  id = 's',
): ChecklistSection => ({ id, title: 'Section', buildingKinds, items })

const answer = (itemId: string, value = '', note = '') => ({
  itemId,
  values: value ? [value] : [],
  note,
  photoIds: ['p'],
})

const HEATING = item('heating', {
  type: 'choice',
  options: [
    { id: 'boiler', label: 'Boiler', isFault: false },
    { id: 'none', label: 'None', isFault: true },
  ],
})
const PRESSURE = item('pressure', {
  type: 'number',
  unit: 'bar',
  min: 1,
  max: 2.5,
  askWhen: { itemId: 'heating', values: ['boiler'] },
})
const LEAK = item('leak', {
  askWhen: { itemId: 'pressure', values: ['pass'] },
})

describe('the questions to ask', () => {
  const sections = [
    section([
      item('a'),
      item('b', { askWhen: { itemId: 'a', values: ['fail'] } }),
      item('c', { askWhen: { itemId: 'b', values: ['fail'] } }),
    ]),
  ]
  const asked = (...answers: ReturnType<typeof answer>[]) =>
    visibleSections(sections, answers).flatMap(({ items }) =>
      items.map(({ id }) => id),
    )

  it('follow the answers', () => {
    expect(asked()).toEqual(['a'])
    expect(asked(answer('a', 'pass'))).toEqual(['a'])
    expect(asked(answer('a', 'fail'))).toEqual(['a', 'b'])
    expect(asked(answer('a', 'fail'), answer('b', 'fail'))).toEqual([
      'a',
      'b',
      'c',
    ])
  })

  it('do not follow an answer that is hidden itself', () => {
    expect(asked(answer('a', 'pass'), answer('b', 'fail'))).toEqual(['a'])
  })

  it('leave out sections of other types of building', () => {
    const homes = section([item('x')], ['residential'], 'homes')
    expect(sectionsFor([homes, ...sections], 'office')).toEqual(sections)
    expect(sectionsFor([homes], 'residential')).toEqual([homes])
  })

  it('decide what counts, and what is left at the end', () => {
    const answers = [
      answer('a', 'pass'),
      answer('b', 'fail', 'Old note'),
      answer('c', 'fail'),
    ]
    expect(countAnswers(sections, answers)).toEqual({
      itemCount: 1,
      answeredCount: 1,
      faultCount: 0,
    })
    expect(isComplete(sections, answers)).toBe(true)
    expect(withoutHidden(sections, answers)[1]).toEqual({
      itemId: 'b',
      values: [],
      note: '',
      photoIds: [],
    })
  })
})

describe('an answer', () => {
  it.each([
    ['0.9', true],
    ['1', false],
    ['1,5', false],
    ['2.51', true],
    ['-3', true],
    ['much', false],
    ['', false],
  ])('of %s bar is a fault: %s', (value, expected) => {
    expect(isFault(PRESSURE, [value])).toBe(expected)
  })

  it('is a fault when one of its options is', () => {
    expect(isFault(HEATING, ['boiler'])).toBe(false)
    expect(isFault(HEATING, ['none'])).toBe(true)
    expect(isFault({ ...HEATING, type: 'several' }, ['boiler', 'none'])).toBe(
      true,
    )
  })

  it.each([
    [PRESSURE, '1.2.3', 'Enter a number, such as 21.5'],
    [PRESSURE, '', 'Enter a number'],
    [PRESSURE, '1,2', undefined],
    [HEATING, 'gone', 'Choose an answer'],
    [item('t', { type: 'text' }), '  ', 'Write an answer'],
    [item('t', { type: 'text', isRequired: false }), '', undefined],
    [
      item('n', { type: 'number', isRequired: false }),
      'x',
      'Enter a number, such as 21.5',
    ],
  ])('is checked before people submit', (question, value, message) => {
    expect(problemWithAnswer(question, value ? [value] : [])).toBe(message)
  })

  it('needs a note when it is a fault', () => {
    const sections = [section([HEATING])]
    expect(isComplete(sections, [answer('heating', 'none')])).toBe(false)
    expect(isComplete(sections, [answer('heating', 'none', 'Cold')])).toBe(true)
  })

  it('has a text for people', () => {
    expect(formatAnswer(PRESSURE, ['0.4'])).toBe('0.4 bar')
    expect(formatAnswer(HEATING, ['boiler'])).toBe('Boiler')
    expect(formatAnswer(item('a'), ['not-applicable'])).toBe('Not applicable')
    expect(formatAnswer(item('a'), [])).toBe('')
    expect(joinAnswer('Pressure', '1 bar')).toBe('Pressure: 1 bar')
    expect(joinAnswer('Is it wet?', 'Yes')).toBe('Is it wet? Yes')
  })
})

describe('the problems of a checklist', () => {
  const messages = (...sections: ChecklistSection[]) =>
    findProblems(sections).map(({ itemId, message }) => [itemId, message])

  it('are none when it is good', () => {
    expect(messages(section([HEATING, PRESSURE]))).toEqual([])
  })

  it.each([
    ['a later question', [PRESSURE, HEATING], /comes later/],
    [
      'itself',
      [item('a', { askWhen: { itemId: 'a', values: ['fail'] } })],
      /comes later/,
    ],
    ['a question that is gone', [PRESSURE], /question that is gone/],
    [
      'a question without fixed answers',
      [HEATING, PRESSURE, LEAK],
      /without fixed answers/,
    ],
    [
      'an answer that is gone',
      [
        {
          ...HEATING,
          options: HEATING.options.map((each) => ({
            ...each,
            id: `${each.id}-2`,
          })),
        },
        PRESSURE,
      ],
      /answer that is gone/,
    ],
    [
      'no answer',
      [HEATING, { ...PRESSURE, askWhen: { itemId: 'heating', values: [] } }],
      /Choose the answers/,
    ],
  ])('find a rule that depends on %s', (_, items, message) => {
    expect(messages(section(items)).at(-1)?.[1]).toMatch(message)
  })

  it('find a rule that some buildings can never meet', () => {
    const homes = section([HEATING], ['residential'], 'homes')
    expect(messages(homes, section([PRESSURE], ['residential']))).toEqual([])
    expect(messages(homes, section([PRESSURE]))[0]?.[1]).toMatch(/never get/)
  })

  it('find what is not finished', () => {
    const broken = {
      ...section([
        item('q', { question: ' ' }),
        item('c', {
          type: 'choice',
          options: [
            { id: '1', label: 'Yes', isFault: false },
            { id: '2', label: 'yes ', isFault: false },
          ],
        }),
        item('n', { type: 'number', min: 3, max: 2 }),
      ]),
      title: '',
    }
    expect(messages(broken, section([]))).toEqual([
      [null, 'Give the section a title'],
      ['q', 'Write the question'],
      ['c', 'Two answers have the same text'],
      ['n', 'The lowest value is above the highest'],
      [null, 'Add a question to the section'],
    ])
  })
})

describe('the changes', () => {
  it('are by question, whatever its place', () => {
    const before = [section([item('a'), item('b'), item('c')])]
    const after = [
      section([item('c'), item('d'), item('a', { severity: 'urgent' })]),
    ]
    expect(changesBetween(before, after)).toEqual({
      added: ['Question d'],
      changed: ['Question a'],
      removed: ['Question b'],
      sections: [],
      isReordered: true,
    })
  })

  it('know when only the order is different', () => {
    const before = [section([item('a'), item('b')])]
    const after = [section([item('b'), item('a')])]
    expect(changesBetween(before, after).isReordered).toBe(true)
    expect(changesBetween(before, before).isReordered).toBe(false)
  })

  it('do not take a new or removed question for another order', () => {
    const before = [section([item('a'), item('b')])]
    const after = [section([item('c'), item('b')])]
    expect(changesBetween(before, after).isReordered).toBe(false)
  })

  it('name the sections, also when a question changed too', () => {
    const named = (id: string, title: string, kinds: BuildingKind[] = []) => ({
      ...section([item(id)], kinds, id),
      title,
    })
    const before = [
      named('1', 'Outside'),
      named('2', 'Roof'),
      named('3', 'Old'),
    ]
    const after = [
      {
        ...named('1', 'Outside', ['office']),
        items: [item('1', { help: 'x' })],
      },
      named('2', 'Top'),
      named('4', 'New'),
    ]
    expect(changesBetween(before, after)).toMatchObject({
      changed: ['Question 1'],
      sections: ['Outside', 'Top', 'New', 'Old'],
      isReordered: false,
    })
  })
})
