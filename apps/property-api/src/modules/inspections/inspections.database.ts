import type { Inspection } from '@property/api-contract'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { JPEG, SECTIONS, startTestApi } from '../../test-api.ts'

const api = await startTestApi('inspections')
const { send } = api
const [SLUG] = api.slugs
const ADMIN = `admin-${SLUG}`
const INSPECTOR = `inspector-${SLUG}`
const ALL = `/tenants/${SLUG}/inspections`
let checklist: string

beforeAll(async () => {
  checklist = await api.addChecklist(SLUG)
})
afterAll(() => api.stop())

const start = (
  buildingId: string,
  person = INSPECTOR,
  checklistId = checklist,
) => send(person, 'POST', ALL, { buildingId, checklistId })

/** A new draft in a new building. */
async function draft(): Promise<Inspection> {
  return (await start(await api.addBuilding(SLUG))).body
}

let saves = 0
const answer = (
  { id }: Inspection,
  itemId: string,
  version: number,
  change: object = {},
  person = INSPECTOR,
) =>
  send(person, 'PUT', `${ALL}/${id}/answers/${itemId}`, {
    values: ['pass'],
    note: '',
    photoIds: [],
    version,
    saveId: `save-${saves++}`,
    ...change,
  })

const submit = ({ id }: Inspection, version: number) =>
  send(INSPECTOR, 'POST', `${ALL}/${id}/submission`, { version })

const addPhoto = async ({ id }: Inspection): Promise<string> =>
  (await send(INSPECTOR, 'POST', `${ALL}/${id}/photos`, JPEG)).body.id

const photo = (id: string) =>
  send(ADMIN, 'GET', `/tenants/${SLUG}/photos/${id}`)

it('have one draft for each person and building', async () => {
  const building = await api.addBuilding(SLUG)
  const all = await Promise.all([1, 2, 3].map(() => start(building)))
  expect(new Set(all.map(({ body }) => body.id)).size).toBe(1)
  expect(all.map(({ status }) => status).sort()).toEqual([200, 200, 201])

  // With a draft, the checklist does not matter.
  expect((await start(building, INSPECTOR, '')).status).toBe(200)
  expect((await start(building, ADMIN)).body.id).not.toBe(all[0]?.body.id)
})

it('start only with a published checklist that asks something', async () => {
  const building = await api.addBuilding(SLUG)
  const { id } = (
    await send(ADMIN, 'POST', `/tenants/${SLUG}/checklists`, {
      name: 'Draft',
      copyOf: checklist,
    })
  ).body
  expect((await start(building, INSPECTOR, id)).status).toBe(404)
  expect((await start(building, INSPECTOR, 'nonsense')).status).toBe(404)

  const homes = await api.addChecklist(
    SLUG,
    SECTIONS.map((each) => ({ ...each, buildingKinds: ['residential'] })),
  )
  expect((await start(building, INSPECTOR, homes)).status).toBe(422)
})

it('are changed only by the person who started them', async () => {
  const mine = await draft()
  expect(mine).toMatchObject({
    editable: true,
    status: 'draft',
    inspectorName: INSPECTOR,
    itemCount: 1,
    checklist: { name: 'Round', number: 1 },
  })
  const { body } = await send(ADMIN, 'GET', `${ALL}/${mine.id}`)
  expect(body.editable).toBe(false)
  expect((await answer(mine, 'roof', 1, {}, ADMIN)).status).toBe(403)
  expect(
    (await send(ADMIN, 'POST', `${ALL}/${mine.id}/photos`, JPEG)).status,
  ).toBe(403)
})

it('refuse an old version, but accept the same save again', async () => {
  const mine = await draft()
  const save = { saveId: 'same' }
  expect((await answer(mine, 'roof', 1, save)).body).toEqual({ version: 2 })
  expect((await answer(mine, 'roof', 1, save)).body).toEqual({ version: 2 })
  expect((await answer(mine, 'roof', 1)).status).toBe(409)
  expect((await answer(mine, 'other', 2)).status).toBe(404)
  expect((await answer(mine, 'roof', 2, { note: 'a\0' })).status).toBe(422)

  const both = await Promise.all([
    answer(mine, 'roof', 2),
    answer(mine, 'where', 2),
  ])
  expect(both.map(({ status }) => status).sort()).toEqual([200, 409])
})

it('keep a photo as long as an answer has it', async () => {
  const mine = await draft()
  const [first, second] = [await addPhoto(mine), await addPhoto(mine)]
  expect((await photo(first)).body).toEqual(JPEG)

  await answer(mine, 'roof', 1, { photoIds: [first, second] })
  await answer(mine, 'where', 2, { photoIds: [first] })
  await answer(mine, 'roof', 3)
  expect((await photo(first)).status).toBe(200)
  expect((await photo(second)).status).toBe(404)

  // It belongs to this inspection only.
  const other = await draft()
  expect((await answer(other, 'roof', 1, { photoIds: [first] })).status).toBe(
    422,
  )
})

it('take only photos', async () => {
  const mine = await draft()
  const path = `${ALL}/${mine.id}/photos`
  const png = new Uint8Array([0x89, 0x50, 0x4e])
  expect((await send(INSPECTOR, 'POST', path, png)).status).toBe(422)
  expect((await send(INSPECTOR, 'POST', path, { a: 1 })).status).toBe(422)
  const large = new Uint8Array(2_100_000)
  expect((await send(INSPECTOR, 'POST', path, large)).status).toBe(413)
})

it('end with faults and a date, and do not change after that', async () => {
  const mine = await draft()
  const building = `/tenants/${SLUG}/buildings/${mine.building.id}`
  const faults = async () =>
    (await send(INSPECTOR, 'GET', `${building}/faults`)).body
  expect((await submit(mine, 1)).status).toBe(422)

  const [kept, lost] = [await addPhoto(mine), await addPhoto(mine)]
  await answer(mine, 'roof', 1, { values: ['fail'] })
  await answer(mine, 'where', 2, { values: ['North'] })
  // A fault needs a note.
  expect((await submit(mine, 3)).status).toBe(422)
  await answer(mine, 'roof', 3, {
    values: ['fail'],
    note: 'A hole',
    photoIds: [kept],
  })
  expect(await faults()).toEqual([])
  expect((await submit(mine, 3)).status).toBe(409)

  const { body } = await submit(mine, 4)
  expect(body).toMatchObject({
    status: 'submitted',
    editable: false,
    faultCount: 1,
  })
  expect(await faults()).toMatchObject([
    {
      inspectionId: mine.id,
      answer: 'Fail',
      note: 'A hole',
      severity: 'urgent',
      photoIds: [kept],
    },
  ])
  expect((await photo(kept)).status).toBe(200)
  expect((await photo(lost)).status).toBe(404)
  // The version stays, so somebody who edits the building can still save.
  expect((await send(ADMIN, 'GET', building)).body).toMatchObject({
    version: 1,
    lastInspectedOn: new Date().toLocaleDateString('sv-SE', {
      timeZone: 'Europe/Helsinki',
    }),
  })
  expect((await answer(mine, 'roof', 5)).status).toBe(403)
  // The next inspection of the building is a new one.
  expect((await start(mine.building.id)).status).toBe(201)
})

it('lose the answers to questions that are no longer asked', async () => {
  const mine = await draft()
  const lost = await addPhoto(mine)
  await answer(mine, 'where', 1, { values: ['North'], photoIds: [lost] })
  await answer(mine, 'roof', 2)
  const { body } = await submit(mine, 3)
  expect(body.answers[1]).toEqual({
    itemId: 'where',
    values: [],
    note: '',
    photoIds: [],
  })
  expect((await photo(lost)).status).toBe(404)
})

it('are listed with the newest first, by building and status', async () => {
  const mine = await draft()
  const list = async (query: string) =>
    (await send(ADMIN, 'GET', `${ALL}?${query}`)).body
  expect((await list('')).items[0].id).toBe(mine.id)
  const here = `buildingId=${mine.building.id}`
  expect(await list(`${here}&status=draft`)).toMatchObject({
    total: 1,
    page: 1,
    items: [{ id: mine.id, building: { address: 'Street 1, 00100 Helsinki' } }],
  })
  expect((await list(`${here}&status=submitted`)).total).toBe(0)
})

it('lose forgotten photos after a week, but not those of an answer', async () => {
  const mine = await draft()
  const [kept, forgotten] = [await addPhoto(mine), await addPhoto(mine)]
  await answer(mine, 'roof', 1, { photoIds: [kept] })
  await api.owner
    .updateTable('photos')
    .set({ created_at: new Date(Date.now() - 8 * 24 * 60 * 60_000) })
    .where('id', 'in', [kept, forgotten])
    .execute()
  const fresh = await addPhoto(mine)

  // Somebody else adds a photo somewhere else.
  await addPhoto(await draft())
  expect((await photo(kept)).status).toBe(200)
  expect((await photo(fresh)).status).toBe(200)
  expect((await photo(forgotten)).status).toBe(404)
})

it('have room for a limited amount of photos', async () => {
  const mine = await draft()
  await api.owner
    .updateTable('photos')
    .set({ bytes: Buffer.alloc(50_000_000) })
    .where('id', '=', await addPhoto(mine))
    .execute()
  const path = `${ALL}/${mine.id}/photos`
  expect((await send(INSPECTOR, 'POST', path, JPEG)).status).toBe(507)
  expect(await addPhoto(await draft())).toBeTruthy()
})
