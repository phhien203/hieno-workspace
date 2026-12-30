import type { BuildingPage, Session } from '@property/api-contract'
import { getResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { createHandlers } from './handlers'
import { SETTINGS_KEY } from './settings'

const BUILDING = {
  name: 'New House',
  kind: 'residential',
  street: 'Uusitie 1',
  postalCode: '00100',
  city: 'Helsinki',
}

let handlers: ReturnType<typeof createHandlers>

async function send(method: string, path: string, body?: unknown) {
  const response = await getResponse(
    handlers,
    new Request(`http://localhost/api${path}`, {
      method,
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  )
  if (!response) throw new Error(`Nothing answers ${method} ${path}`)
  return response
}

const signIn = (userId: string) => send('POST', '/session', { userId })

async function list(tenant: string, query = ''): Promise<BuildingPage> {
  return (await send('GET', `/tenants/${tenant}/buildings${query}`)).json()
}

beforeEach(() => {
  sessionStorage.clear()
  sessionStorage.setItem(SETTINGS_KEY, '{"delay":0}')
  handlers = createHandlers(sessionStorage)
})

describe('the session', () => {
  it('has the permissions of the person in each company', async () => {
    const session: Session = await (await signIn('aino')).json()

    expect(
      session.memberships.map(({ tenant, role, permissions }) => [
        tenant.slug,
        role,
        permissions.includes('building.create'),
      ]),
    ).toEqual([
      ['northside', 'admin', true],
      ['harbour', 'inspector', false],
    ])
  })

  it('survives a reload and ends when the person signs out', async () => {
    await signIn('mikko')
    handlers = createHandlers(sessionStorage)
    expect((await send('GET', '/session')).status).toBe(200)

    await send('DELETE', '/session')
    expect((await send('GET', '/session')).status).toBe(401)
  })
})

describe('requests about a company', () => {
  const REQUESTS: [string, string, unknown?][] = [
    ['GET', '/buildings'],
    ['POST', '/buildings', BUILDING],
    ['GET', '/buildings/h-1'],
    ['PUT', '/buildings/h-1', BUILDING],
  ]

  it.each(REQUESTS)('need a session: %s %s', async (method, path, body) => {
    const response = await send(method, `/tenants/harbour${path}`, body)
    expect(response.status).toBe(401)
  })

  it.each(REQUESTS)(
    'are refused for people outside it: %s %s',
    async (method, path, body) => {
      await signIn('mikko')
      const outside = await send(method, `/tenants/harbour${path}`, body)
      const missing = await send(method, `/tenants/nobody${path}`, body)

      expect(outside.status).toBe(403)
      // The answer does not tell which companies exist.
      expect(await missing.json()).toEqual(await outside.json())
    },
  )

  it('do not find the building of another company', async () => {
    await signIn('aino')
    const read = await send('GET', '/tenants/northside/buildings/h-1')
    const write = await send(
      'PUT',
      '/tenants/northside/buildings/h-1',
      BUILDING,
    )

    expect([read.status, write.status]).toEqual([404, 404])
  })

  it('need the permission in that company', async () => {
    await signIn('aino')
    const path = '/tenants/harbour/buildings'
    expect((await send('POST', path, BUILDING)).status).toBe(403)
    expect((await send('PUT', `${path}/h-1`, BUILDING)).status).toBe(403)
  })
})

describe('buildings', () => {
  beforeEach(() => signIn('aino'))

  it('are searched, sorted and paged', async () => {
    const first = await list('northside')
    expect(first).toMatchObject({ page: 1, pageCount: 3, total: 23 })
    expect(first.items).toHaveLength(10)
    expect(first.items[0].name).toBe('Alder Yard')

    const found = await list('northside', '?search=espoo&order=descending')
    expect(found.items.every(({ city }) => city === 'Espoo')).toBe(true)
    expect(found.items[0].name).toBe('Spruce Tower')
  })

  it('give the last page after the end', async () => {
    expect((await list('northside', '?page=99')).page).toBe(3)
  })

  it('are added only to their own company, and survive a reload', async () => {
    const before = await list('harbour')
    await send('POST', '/tenants/northside/buildings', BUILDING)
    handlers = createHandlers(sessionStorage)

    expect((await list('northside', '?search=new house')).total).toBe(1)
    expect(await list('harbour')).toEqual(before)
  })

  it('are not saved when a field is not valid', async () => {
    const response = await send('PUT', '/tenants/northside/buildings/n-1', {
      ...BUILDING,
      postalCode: '123',
    })
    expect(response.status).toBe(422)
  })
})
