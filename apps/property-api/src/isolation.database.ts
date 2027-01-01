import type { BuildingPage, Session } from '@property/api-contract'
import { sql } from 'kysely'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { PERMISSIONS } from './common/tenancy/companies.ts'
import { HOUSE, JPEG, SECTIONS, startTestApi } from './test-api.ts'

const api = await startTestApi('isolation')
const { send, database, owner } = api
const [A, B] = api.slugs
const ADMIN = `admin-${A}`

/** The ids of what each company has, by the name in the paths below. */
const ids: Record<string, Record<string, string>> = {}

beforeAll(async () => {
  for (const slug of api.slugs) {
    const building = await api.addBuilding(slug, { name: slug })
    const checklist = await api.addChecklist(slug)
    const inspections = `/tenants/${slug}/inspections`
    const inspection = (
      await send(`admin-${slug}`, 'POST', inspections, {
        buildingId: building,
        checklistId: checklist,
      })
    ).body.id
    const photo = (
      await send(
        `admin-${slug}`,
        'POST',
        `${inspections}/${inspection}/photos`,
        JPEG,
      )
    ).body.id
    ids[slug] = { building, checklist, inspection, photo }
  }
})

afterAll(() => api.stop())

it('needs a token', async () => {
  const response = await fetch(`${api.base}/session`)
  expect(response.status).toBe(401)
})

it('gives people their own companies only', async () => {
  const session: Session = (await send(ADMIN, 'GET', '/session')).body
  expect(session.memberships.map(({ tenant }) => tenant.slug)).toEqual([A])
  expect((await send('nobody', 'GET', '/session')).body.memberships).toEqual([])
})

const ANSWER = {
  values: ['pass'],
  note: '',
  photoIds: [],
  version: 1,
  saveId: 'a',
}

// Every request about a company, by somebody who is an admin, but of another one.
it.each<[string, string, object?]>([
  ['GET', '/buildings'],
  ['POST', '/buildings', HOUSE],
  ['GET', '/buildings/:building'],
  ['PUT', '/buildings/:building', { ...HOUSE, version: 1 }],
  ['GET', '/buildings/:building/checklists'],
  ['GET', '/buildings/:building/faults'],
  ['GET', '/checklists'],
  ['POST', '/checklists', { name: 'Mine', copyOf: null }],
  ['GET', '/checklists/:checklist'],
  [
    'PUT',
    '/checklists/:checklist',
    { name: 'Mine', sections: SECTIONS, version: 3 },
  ],
  ['POST', '/checklists/:checklist/publication', { version: 3 }],
  ['GET', '/inspections'],
  ['POST', '/inspections', { buildingId: '', checklistId: '' }],
  ['GET', '/inspections/:inspection'],
  ['PUT', '/inspections/:inspection/answers/roof', ANSWER],
  ['POST', '/inspections/:inspection/photos', JPEG],
  ['POST', '/inspections/:inspection/submission', { version: 1 }],
  ['GET', '/photos/:photo'],
])('refuses %s %s from another company', async (method, path, body) => {
  const theirs = path.replace(/:(\w+)/, (_, name) => ids[B]?.[name] ?? '')
  const status = async (slug: string) =>
    (await send(ADMIN, method, `/tenants/${slug}${theirs}`, body)).status
  expect(await status(B)).toBe(403)
  expect(await status('test-none')).toBe(403)
  // The id of what they have does not work in our own company either.
  if (path.includes(':')) expect(await status(A)).toBe(404)
})

it('does not connect our things with those of others', async () => {
  const start = (buildingId = '', checklistId = '') =>
    send(`inspector-${A}`, 'POST', `/tenants/${A}/inspections`, {
      buildingId,
      checklistId,
    })
  const [ours, theirs] = [ids[A], ids[B]]
  expect((await start(theirs?.building, ours?.checklist)).status).toBe(404)
  expect((await start(ours?.building, theirs?.checklist)).status).toBe(404)
  expect(
    (
      await send(ADMIN, 'POST', `/tenants/${A}/checklists`, {
        name: 'Copy',
        copyOf: theirs?.checklist,
      })
    ).status,
  ).toBe(404)
  expect(
    (
      await send(
        ADMIN,
        'PUT',
        `/tenants/${A}/inspections/${ours?.inspection}/answers/roof`,
        { ...ANSWER, photoIds: [theirs?.photo] },
      )
    ).status,
  ).toBe(422)
  const list = `/tenants/${A}/inspections?buildingId=`
  for (const id of [theirs?.building, 'nonsense']) {
    expect((await send(ADMIN, 'GET', list + id)).body.total).toBe(0)
  }
})

it('hides other companies from queries that forget to ask', async () => {
  for (const table of [
    'buildings',
    'memberships',
    'checklists',
    'checklist_versions',
    'inspections',
    'photos',
  ] as const) {
    expect(await database.selectFrom(table).selectAll().execute()).toEqual([])
  }

  const { body } = await send(ADMIN, 'GET', `/tenants/${A}/buildings`)
  expect((body as BuildingPage).items.map(({ name }) => name)).toEqual([A])

  // Also writing a row for somebody else fails.
  const tenantId = async (slug: string) =>
    (
      await owner
        .selectFrom('tenants')
        .select('id')
        .where('slug', '=', slug)
        .executeTakeFirstOrThrow()
    ).id
  const [a, b] = [await tenantId(A), await tenantId(B)]
  for (const insert of [
    sql`insert into buildings (tenant_id, name, kind, street, postal_code, city)
      values (${b}, 'x', 'office', 'x', '00100', 'x')`,
    sql`insert into checklists (tenant_id, name, sections) values (${b}, 'x', '[]')`,
    sql`insert into photos (tenant_id, inspection_id, bytes)
      values (${b}, ${ids[B]?.['inspection']}, '')`,
  ]) {
    await expect(
      database.transaction().execute(async (transaction) => {
        await sql`select set_config('app.tenant_id', ${a}, true)`.execute(
          transaction,
        )
        await insert.execute(transaction)
      }),
    ).rejects.toThrow(/row-level security/)
  }
})

it('follows permissions, versions and the rules for fields', async () => {
  const path = `/tenants/${A}/buildings`
  const one = `${path}/${ids[A]?.['building']}`
  expect(PERMISSIONS.inspector).not.toContain('building.create')
  expect((await send(`inspector-${A}`, 'POST', path, HOUSE)).status).toBe(403)
  expect(
    (await send(ADMIN, 'POST', path, { ...HOUSE, postalCode: '1' })).status,
  ).toBe(422)
  expect((await send(ADMIN, 'GET', `${path}/nonsense`)).status).toBe(404)

  const change = { ...HOUSE, name: '100% test_a', version: 1 }
  expect((await send(ADMIN, 'PUT', one, change)).body.version).toBe(2)
  expect((await send(ADMIN, 'PUT', one, change)).status).toBe(409)
  expect((await send(ADMIN, 'GET', `${path}?search=0%25%20t`)).body.total).toBe(
    1,
  )
  expect(
    (await send(ADMIN, 'GET', `${path}?search=t%25a&page=9`)).body,
  ).toMatchObject({ total: 0, page: 1 })
})
