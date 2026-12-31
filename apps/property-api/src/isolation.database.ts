import type { AddressInfo } from 'node:net'
import { createLogger } from '@property/http-server'
import type { BuildingPage, Session } from '@property/api-contract'
import { sql } from 'kysely'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { createApp } from './app.ts'
import { PERMISSIONS } from './common/tenancy/companies.ts'
import { connect } from './infra/db/database.ts'

// Its own companies, so it does not touch the demo data.
const owner = connect(process.env['OWNER_DATABASE_URL'] ?? '')
const database = connect(process.env['DATABASE_URL'] ?? '')
// A token is only the name of the person here. tokens.spec.ts is about real ones.
const server = createApp({
  database,
  logger: createLogger('test', 'silent'),
  readToken: async (token) => ({ subject: token, name: token }),
}).listen(0)

const HOUSE = {
  name: 'House',
  kind: 'office',
  street: 'Street 1',
  postalCode: '00100',
  city: 'Helsinki',
}
const ids: Record<string, string> = {}

const clean = () =>
  owner.deleteFrom('tenants').where('slug', 'like', 'test-%').execute()

async function send(
  person: string,
  method: string,
  path: string,
  body?: object,
) {
  const { port } = server.address() as AddressInfo
  const response = await fetch(`http://localhost:${port}/api${path}`, {
    method,
    headers: {
      authorization: `Bearer ${person}`,
      'content-type': 'application/json',
    },
    ...(body && { body: JSON.stringify(body) }),
  })
  return { status: response.status, body: JSON.parse(await response.text()) }
}

beforeAll(async () => {
  await clean()
  for (const slug of ['test-a', 'test-b']) {
    const { id } = await owner
      .insertInto('tenants')
      .values({
        slug,
        name: slug,
        logo_url: '',
        color: '',
        color_dark: '',
        color_medium_light: '',
        color_light: '',
      })
      .returning('id')
      .executeTakeFirstOrThrow()
    await owner
      .insertInto('memberships')
      .values([
        { subject: `admin-${slug}`, tenant_id: id, role: 'admin' },
        { subject: `inspector-${slug}`, tenant_id: id, role: 'inspector' },
      ])
      .execute()
    const { body } = await send(
      `admin-${slug}`,
      'POST',
      `/tenants/${slug}/buildings`,
      { ...HOUSE, name: slug },
    )
    ids[slug] = body.id
  }
})

afterAll(async () => {
  server.close()
  await clean()
  await Promise.all([owner.destroy(), database.destroy()])
})

it('needs a token', async () => {
  const { port } = server.address() as AddressInfo
  const response = await fetch(`http://localhost:${port}/api/session`)
  expect(response.status).toBe(401)
})

it('gives people their own companies only', async () => {
  const session: Session = (await send('admin-test-a', 'GET', '/session')).body
  expect(session.memberships.map(({ tenant }) => tenant.slug)).toEqual([
    'test-a',
  ])
  expect((await send('nobody', 'GET', '/session')).body.memberships).toEqual([])
})

// Every request about a company, by somebody who is an admin, but of another one.
it.each([
  ['GET', '/buildings', undefined],
  ['POST', '/buildings', HOUSE],
  ['GET', '/buildings/:id', undefined],
  ['PUT', '/buildings/:id', { ...HOUSE, version: 1 }],
])('refuses %s %s from another company', async (method, path, body) => {
  const of = (slug: string) =>
    `/tenants/${slug}${path.replace(':id', ids['test-b'] ?? '')}`
  expect((await send('admin-test-a', method, of('test-b'), body)).status).toBe(
    403,
  )
  expect(
    (await send('admin-test-a', method, of('test-none'), body)).status,
  ).toBe(403)
  // The id of their building does not work in our own company either.
  if (path.includes(':id')) {
    expect(
      (await send('admin-test-a', method, of('test-a'), body)).status,
    ).toBe(404)
  }
})

it('hides other companies from queries that forget to ask', async () => {
  expect(await database.selectFrom('buildings').selectAll().execute()).toEqual(
    [],
  )
  expect(
    await database.selectFrom('memberships').selectAll().execute(),
  ).toEqual([])

  const { body } = await send(
    'admin-test-a',
    'GET',
    '/tenants/test-a/buildings',
  )
  expect((body as BuildingPage).items.map(({ name }) => name)).toEqual([
    'test-a',
  ])

  // Also writing a row for somebody else fails.
  const [b] = await owner
    .selectFrom('tenants')
    .select('id')
    .where('slug', '=', 'test-b')
    .execute()
  const [a] = await owner
    .selectFrom('tenants')
    .select('id')
    .where('slug', '=', 'test-a')
    .execute()
  await expect(
    database.transaction().execute(async (transaction) => {
      await sql`select set_config('app.tenant_id', ${a?.id}, true)`.execute(
        transaction,
      )
      await sql`insert into buildings (tenant_id, name, kind, street, postal_code, city)
        values (${b?.id}, 'x', 'office', 'x', '00100', 'x')`.execute(
        transaction,
      )
    }),
  ).rejects.toThrow(/row-level security/)
})

it('follows permissions, versions and the rules for fields', async () => {
  expect(PERMISSIONS.inspector).not.toContain('building.create')
  const path = `/tenants/test-a/buildings`
  const one = `${path}/${ids['test-a']}`
  expect((await send('inspector-test-a', 'POST', path, HOUSE)).status).toBe(403)
  expect(
    (await send('admin-test-a', 'POST', path, { ...HOUSE, postalCode: '1' }))
      .status,
  ).toBe(422)
  expect((await send('admin-test-a', 'GET', `${path}/nonsense`)).status).toBe(
    404,
  )

  const change = { ...HOUSE, name: '100% test_a', version: 1 }
  expect((await send('admin-test-a', 'PUT', one, change)).body.version).toBe(2)
  expect((await send('admin-test-a', 'PUT', one, change)).status).toBe(409)
  expect(
    (await send('admin-test-a', 'GET', `${path}?search=0%25%20t`)).body.total,
  ).toBe(1)
  expect(
    (await send('admin-test-a', 'GET', `${path}?search=t%25a&page=9`)).body,
  ).toMatchObject({ total: 0, page: 1 })
})
