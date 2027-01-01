import type { Checklist } from '@property/api-contract'
import { afterAll, expect, it } from 'vitest'
import { SECTIONS, startTestApi } from '../../test-api.ts'

const api = await startTestApi('checklists')
const { send } = api
const [SLUG] = api.slugs
const ADMIN = `admin-${SLUG}`
const ALL = `/tenants/${SLUG}/checklists`

afterAll(() => api.stop())

const create = async (body: object): Promise<Checklist> =>
  (await send(ADMIN, 'POST', ALL, body)).body

it('are only for people who manage them', async () => {
  const inspector = `inspector-${SLUG}`
  expect((await send(inspector, 'GET', ALL)).status).toBe(403)
})

it('have a draft that reaches inspectors when it is published', async () => {
  const { id } = await create({ name: ' Winter ', copyOf: null })
  const one = `${ALL}/${id}`
  const publish = (version: number) =>
    send(ADMIN, 'POST', `${one}/publication`, { version })
  // Nothing to ask yet.
  expect((await publish(1)).status).toBe(422)

  const change = { name: 'Winter', sections: SECTIONS, version: 1 }
  const saved = await send(ADMIN, 'PUT', one, change)
  expect(saved.body).toMatchObject({
    version: 2,
    questionCount: 2,
    hasChanges: true,
    published: null,
  })
  expect((await send(ADMIN, 'PUT', one, change)).status).toBe(409)
  expect((await publish(1)).status).toBe(409)

  expect((await publish(2)).body).toMatchObject({
    version: 3,
    hasChanges: false,
    publishedNumber: 1,
    published: { number: 1, publisherName: ADMIN, sections: SECTIONS },
  })

  const building = await api.addBuilding(SLUG)
  const choices = async () =>
    (
      await send(
        ADMIN,
        'GET',
        `/tenants/${SLUG}/buildings/${building}/checklists`,
      )
    ).body
  await send(ADMIN, 'PUT', one, { ...change, name: 'Draft', version: 3 })
  expect(await choices()).toEqual([{ id, name: 'Winter', questionCount: 2 }])
  expect((await publish(4)).body.publishedNumber).toBe(2)
  expect(await choices()).toEqual([{ id, name: 'Draft', questionCount: 2 }])

  const copy = await create({ name: 'Copy', copyOf: id })
  expect(copy).toMatchObject({ sections: SECTIONS, publishedNumber: null })
  const { body } = await send(ADMIN, 'GET', ALL)
  expect(body.map(({ name }: Checklist) => name)).toEqual(['Copy', 'Draft'])
})

it('publish once when two people do it at the same time', async () => {
  const { id } = await create({ name: 'Both', copyOf: null })
  await send(ADMIN, 'PUT', `${ALL}/${id}`, {
    name: 'Both',
    sections: SECTIONS,
    version: 1,
  })
  const answers = await Promise.all(
    [1, 2].map(() =>
      send(ADMIN, 'POST', `${ALL}/${id}/publication`, { version: 2 }),
    ),
  )
  expect(answers.map(({ status }) => status).sort()).toEqual([200, 409])
})

const [SECTION] = SECTIONS
const [ITEM] = SECTION?.items ?? []
const withItem = (change: object) => [
  { ...SECTION, items: [{ ...ITEM, ...change }] },
]

it.each<[string, object]>([
  ['an unknown type of building', [{ ...SECTION, buildingKinds: ['castle'] }]],
  ['the same section twice', [...SECTIONS, ...SECTIONS]],
  ['a range that is no number', withItem({ type: 'number', min: 'x' })],
  ['a rule that is no rule', withItem({ askWhen: 7 })],
  [
    'answers to a question that has none',
    withItem({ options: [{ id: 'a', label: 'A', isFault: false }] }),
  ],
  ['a text that the database cannot keep', withItem({ question: 'a\0b' })],
  ['half an emoji', withItem({ question: '\ud83d' })],
  ['a text that is too long', withItem({ question: 'a'.repeat(201) })],
])('are not saved with %s', async (_, sections) => {
  const { id } = await create({ name: 'Broken', copyOf: null })
  const update = { name: 'Broken', sections, version: 1 }
  expect((await send(ADMIN, 'PUT', `${ALL}/${id}`, update)).status).toBe(422)
})

it('are saved when they are as large as the contract allows', async () => {
  const { id } = await create({ name: 'Large', copyOf: null })
  const long = (length: number) => 'ä'.repeat(length)
  const items = Array.from({ length: 300 }, (_, index) => ({
    ...ITEM,
    id: `${index}`.padEnd(50, 'x'),
    question: long(200),
    help: long(300),
    type: 'several',
    options: Array.from({ length: 20 }, (_, option) => ({
      id: `${option}`.padEnd(50, 'x'),
      label: long(100),
      isFault: false,
    })),
  }))
  const update = {
    name: 'Large',
    sections: [{ ...SECTION, items }],
    version: 1,
  }
  expect((await send(ADMIN, 'PUT', `${ALL}/${id}`, update)).status).toBe(200)
})

it('are not saved with a version that cannot exist', async () => {
  const { id } = await create({ name: 'Version', copyOf: null })
  const update = { name: 'Version', sections: [], version: 2 ** 31 }
  expect((await send(ADMIN, 'PUT', `${ALL}/${id}`, update)).status).toBe(422)
})
