import type {
  Building,
  BuildingPage,
  Checklist,
  ChecklistChoice,
  ChecklistSummary,
  Inspection,
  InspectionPage,
  Session,
} from '@property/api-contract'
import { isComplete, visibleSections } from '@property/checklist-rules'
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
const UPDATE = { ...BUILDING, version: 1 }
const BRAND = { version: 1, color: '#7a1f5c', logo: null }
const ANSWER = {
  values: ['pass'],
  note: '',
  photoIds: [] as string[],
  version: 1,
  saveId: 'a',
}

let handlers: ReturnType<typeof createHandlers>

/** Sends a request like `request`, after choosing the company that it is about. */
async function send(method: string, path: string, body?: unknown) {
  const tenant = /^\/tenants\/([^/]+)/.exec(path)?.[1]
  if (tenant) await choose(tenant)
  return request(method, path, body)
}

const choose = (slug: string) => request('PUT', '/session/tenant', { slug })

async function request(method: string, path: string, body?: unknown) {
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
    ['PUT', '/buildings/h-1', UPDATE],
    ['GET', '/buildings/h-1/faults'],
    ['GET', '/inspections'],
    ['POST', '/inspections', { buildingId: 'h-1', checklistId: 'round' }],
    ['GET', '/inspections/h-1-first'],
    ['PUT', '/inspections/h-1-first/answers/roof', ANSWER],
    ['POST', '/inspections/h-1-first/photos', {}],
    ['POST', '/inspections/h-1-first/submission', { version: 1 }],
    ['GET', '/photos/p'],
    ['PUT', '/brand', BRAND],
    ['GET', '/checklists'],
    ['POST', '/checklists', { name: 'A', copyOf: null }],
    ['GET', '/checklists/round'],
    ['PUT', '/checklists/round', { name: 'A', sections: [], version: 1 }],
    ['POST', '/checklists/round/publication', { version: 1 }],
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

      expect((await choose('harbour')).status).toBe(403)
      expect(outside.status).toBe(409)
      // The answer does not tell which companies exist.
      expect(await missing.json()).toEqual(await outside.json())
    },
  )

  it('work only in the active company', async () => {
    const status = async (slug: string) =>
      (await request('GET', `/tenants/${slug}/buildings`)).status
    const both = async () => [
      await status('northside'),
      await status('harbour'),
    ]
    await signIn('aino')
    expect(await both()).toEqual([409, 409])
    await choose('northside')
    expect(await both()).toEqual([200, 409])
    await choose('harbour')
    expect(await both()).toEqual([409, 200])
    expect((await choose('')).status).toBe(422)

    // Signing in again starts without a company.
    await signIn('aino')
    expect(await (await request('GET', '/session/tenant')).json()).toEqual({
      slug: null,
    })
  })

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

describe('a building that two people change', () => {
  it('keeps the first change', async () => {
    await signIn('aino')
    const path = '/tenants/northside/buildings/n-1'
    const first = await send('PUT', path, { ...UPDATE, name: 'First' })
    const second = await send('PUT', path, { ...UPDATE, name: 'Second' })

    expect([first.status, second.status]).toEqual([200, 409])
    expect(await (await send('GET', path)).json()).toMatchObject({
      name: 'First',
      version: 2,
    })
  })
})

describe('inspections', () => {
  const ALL = '/tenants/northside/inspections'

  async function start(
    buildingId = 'n-4',
    checklistId = 'quick',
  ): Promise<Inspection> {
    return (await send('POST', ALL, { buildingId, checklistId })).json()
  }

  /** Answers every item, and gives the version after that. */
  async function answerAll({ id, answers, version }: Inspection) {
    for (const [index, { itemId }] of answers.entries()) {
      const failed = index === 0
      const saved = await send('PUT', `${ALL}/${id}/answers/${itemId}`, {
        ...ANSWER,
        ...(failed && { values: ['fail'], note: 'A hole' }),
        version,
        saveId: itemId,
      })
      version = (await saved.json()).version
    }
    return version
  }

  beforeEach(() => signIn('mikko'))

  it('explain when each building was last inspected', async () => {
    const { items }: InspectionPage = await (
      await send('GET', `${ALL}?buildingId=n-1`)
    ).json()
    const building = await send('GET', '/tenants/northside/buildings/n-1')

    expect(items).toHaveLength(1)
    expect(items[0].submittedAt).toContain(
      (await building.json()).lastInspectedOn,
    )
  })

  it('have one draft for each person and building', async () => {
    const mine = await start()
    expect((await start()).id).toBe(mine.id)

    await signIn('aino')
    expect((await start()).id).not.toBe(mine.id)
  })

  it('can be read by others, but changed only by their inspector', async () => {
    const { id } = await start()
    await signIn('aino')

    expect(await (await send('GET', `${ALL}/${id}`)).json()).toMatchObject({
      editable: false,
      inspectorName: 'Mikko Laine',
    })
    for (const [method, path, body] of [
      ['PUT', 'answers/roof', ANSWER],
      ['POST', 'photos', {}],
      ['POST', 'submission', { version: 1 }],
    ] as const) {
      const response = await send(method, `${ALL}/${id}/${path}`, body)
      expect(response.status).toBe(403)
    }
  })

  it('refuse an old version, but accept the same save again', async () => {
    const { id } = await start()
    const path = `${ALL}/${id}/answers/roof`
    const saved = await send('PUT', path, ANSWER)
    const again = await send('PUT', path, ANSWER)
    const old = await send('PUT', path, { ...ANSWER, saveId: 'b' })

    expect(await saved.json()).toEqual({ version: 2 })
    expect(await again.json()).toEqual({ version: 2 })
    expect(old.status).toBe(409)
  })

  it('need every answer, and a note for each fault', async () => {
    const draft = await start()
    const submit = (version: number) =>
      send('POST', `${ALL}/${draft.id}/submission`, { version })
    expect((await submit(1)).status).toBe(422)

    const version = await answerAll(draft)
    const blank = await send('PUT', `${ALL}/${draft.id}/answers/roof`, {
      ...ANSWER,
      values: ['fail'],
      note: ' ',
      version,
    })
    expect((await submit((await blank.json()).version)).status).toBe(422)
  })

  it('end with faults, a date and no more changes', async () => {
    const draft = await start()
    const faults = '/tenants/northside/buildings/n-4/faults'
    const version = await answerAll(draft)
    expect(await (await send('GET', faults)).json()).toEqual([])

    const path = `${ALL}/${draft.id}`
    await send('POST', `${path}/submission`, { version })

    expect(await (await send('GET', faults)).json()).toMatchObject([
      {
        note: 'A hole',
        inspectionId: draft.id,
        answer: 'Fail',
        severity: 'serious',
      },
    ])
    expect(
      await (await send('GET', '/tenants/northside/buildings/n-4')).json(),
    ).toMatchObject({
      lastInspectedOn: new Date().toLocaleDateString('sv-SE'),
      version: 1,
    })
    const late = await send('PUT', `${path}/answers/roof`, ANSWER)
    expect(late.status).toBe(403)
  })

  it('keep photos inside their company, until an answer drops them', async () => {
    const { id } = await start()
    const added = await getResponse(
      handlers,
      new Request(`http://localhost/api${ALL}/${id}/photos`, {
        method: 'POST',
        body: new Uint8Array([0xff, 0xd8, 1]),
      }),
    )
    if (!added) throw new Error('Nothing answers')
    const photo = (await added.json()).id
    const path = `${ALL}/${id}/answers/roof`
    await send('PUT', path, { ...ANSWER, photoIds: [photo] })

    await signIn('aino')
    const status = async (tenant: string) =>
      (await send('GET', `/tenants/${tenant}/photos/${photo}`)).status
    expect([await status('northside'), await status('harbour')]).toEqual([
      200, 404,
    ])

    await signIn('mikko')
    await send('PUT', path, { ...ANSWER, version: 2, saveId: 'b' })
    expect(await status('northside')).toBe(404)
  })
})

describe('the brand', () => {
  const PATH = '/tenants/northside/brand'
  const brands = async () => {
    const { memberships }: Session = await (
      await send('GET', '/session')
    ).json()
    return memberships.map(({ tenant }) => tenant.brand)
  }

  it('changes for one company, with the steps of its colour', async () => {
    await signIn('aino')
    const [before, harbour] = await brands()
    const published = await send('PUT', PATH, BRAND)

    expect(published.status).toBe(200)
    const [after, other] = await brands()
    expect(after).toMatchObject({
      color: '#7a1f5c',
      logoUrl: before.logoUrl,
      version: 2,
    })
    expect(after.colorLight).not.toBe(before.colorLight)
    expect(other).toEqual(harbour)
  })

  it.each([
    ['a colour that people cannot read', { color: '#ffd400' }],
    ['something else than a colour', { color: 'red; display: none' }],
    [
      'a logo that is not a PNG',
      { logo: 'data:image/svg+xml;base64,PHN2Zz4=' },
    ],
    ['a logo from another place', { logo: 'https://example.com/a.png' }],
  ])('refuses %s', async (_, change) => {
    await signIn('aino')
    const response = await send('PUT', PATH, { ...BRAND, ...change })
    expect(response.status).toBe(422)
  })

  it('refuses an old version, and people without the permission', async () => {
    await signIn('aino')
    await send('PUT', PATH, BRAND)
    expect((await send('PUT', PATH, BRAND)).status).toBe(409)

    await signIn('mikko')
    const response = await send('PUT', PATH, { ...BRAND, version: 2 })
    expect(response.status).toBe(403)
  })
})

it('puts the demo data back', async () => {
  await signIn('aino')
  await send('PUT', '/tenants/northside/buildings/n-1', UPDATE)
  await send('PUT', '/tenants/northside/brand', BRAND)
  sessionStorage.setItem('property-mock-photo/northside/p', 'AAAA')

  expect((await send('DELETE', '/demo-data')).status).toBe(204)

  expect((await send('GET', '/session')).status).toBe(401)
  expect(sessionStorage.getItem('property-mock-photo/northside/p')).toBeNull()
  await signIn('aino')
  const building = await send('GET', '/tenants/northside/buildings/n-1')
  expect(await building.json()).toMatchObject({ version: 1 })
  const { memberships }: Session = await (await send('GET', '/session')).json()
  expect(memberships[0].tenant.brand.version).toBe(1)
})

describe('checklists', () => {
  const ALL = '/tenants/northside/checklists'
  const QUICK = `${ALL}/quick`
  const read = async (path = QUICK): Promise<Checklist> =>
    (await send('GET', path)).json()
  const choices = async (buildingId: string): Promise<ChecklistChoice[]> =>
    (
      await send('GET', `/tenants/northside/buildings/${buildingId}/checklists`)
    ).json()

  it('are only for people who manage them', async () => {
    await signIn('mikko')
    expect((await send('GET', ALL)).status).toBe(403)
    expect((await send('GET', QUICK)).status).toBe(403)
    const change = { name: 'A', sections: [], version: 1 }
    expect((await send('PUT', QUICK, change)).status).toBe(403)
  })

  it('reach inspectors only when they are published', async () => {
    await signIn('aino')
    const { sections, version } = await read()
    const start = async (buildingId: string): Promise<Inspection> =>
      (
        await send('POST', '/tenants/northside/inspections', {
          buildingId,
          checklistId: 'quick',
        })
      ).json()
    const saved = await send('PUT', QUICK, {
      name: 'Short round',
      sections: sections.slice(0, 1),
      version,
    })
    expect(await saved.json()).toMatchObject({
      hasChanges: true,
      publishedNumber: 1,
    })
    expect((await choices('n-4'))[0]).toEqual({
      id: 'quick',
      name: 'Quick round',
      questionCount: 12,
    })
    const old = await start('n-4')
    expect(old).toMatchObject({
      itemCount: 12,
      checklist: { name: 'Quick round', number: 1 },
    })

    const path = `${QUICK}/publication`
    expect((await send('POST', path, { version })).status).toBe(409)
    const published = await send('POST', path, { version: version + 1 })
    expect(await published.json()).toMatchObject({
      hasChanges: false,
      publishedNumber: 2,
      published: { publisherName: 'Aino Virtanen' },
    })
    expect((await choices('n-1'))[0]).toMatchObject({
      name: 'Short round',
      questionCount: 3,
    })
    expect(await start('n-1')).toMatchObject({
      itemCount: 3,
      checklist: { name: 'Short round', number: 2 },
    })
    // The one that had started keeps its questions.
    expect(await start('n-4')).toMatchObject({ id: old.id, itemCount: 12 })
  })

  it('cannot be used where they ask nothing', async () => {
    await signIn('aino')
    const { sections, version, name } = await read()
    const { kind }: Building = await (
      await send('GET', '/tenants/northside/buildings/n-4')
    ).json()
    const other = kind === 'retail' ? 'office' : 'retail'
    await send('PUT', QUICK, {
      name,
      sections: sections.map((each) => ({ ...each, buildingKinds: [other] })),
      version,
    })
    const published = await send('POST', `${QUICK}/publication`, {
      version: version + 1,
    })
    expect(published.status).toBe(200)

    expect((await choices('n-4')).map(({ id }) => id)).toEqual(['yearly'])
    const started = await send('POST', '/tenants/northside/inspections', {
      buildingId: 'n-4',
      checklistId: 'quick',
    })
    expect(started.status).toBe(422)
  })

  it.each([
    ['a range that is no number', { type: 'number', min: 'x' }],
    ['a rule that is no rule', { askWhen: 7 }],
    [
      'too many answers',
      {
        type: 'several',
        options: Array.from({ length: 21 }, (_, index) => ({
          id: `${index}`,
          label: `${index}`,
          isFault: false,
        })),
      },
    ],
  ])('are not saved with %s', async (_, change) => {
    await signIn('aino')
    const { sections, version, name } = await read()
    const [first, ...others] = sections
    const items = [{ ...first.items[0], ...change }, ...first.items.slice(1)]
    const saved = await send('PUT', QUICK, {
      name,
      sections: [{ ...first, items }, ...others],
      version,
    })
    expect(saved.status).toBe(422)
  })

  it('are not saved for an unknown type of building', async () => {
    await signIn('aino')
    const { sections, version, name } = await read()
    const saved = await send('PUT', QUICK, {
      name,
      sections: [{ ...sections[0], buildingKinds: ['castle'] }],
      version,
    })
    expect(saved.status).toBe(422)
  })

  it('can be saved unfinished, but not published', async () => {
    await signIn('aino')
    const { sections, version, name } = await read()
    const broken = sections.map((section) => ({ ...section, title: '' }))
    const saved = await send('PUT', QUICK, { name, sections: broken, version })
    expect(saved.status).toBe(200)

    const published = await send('POST', `${QUICK}/publication`, {
      version: version + 1,
    })
    expect(published.status).toBe(422)
  })

  it('start empty or as a copy, and cannot be used before they are published', async () => {
    await signIn('aino')
    const copy: Checklist = await (
      await send('POST', ALL, { name: ' Winter ', copyOf: 'quick' })
    ).json()
    expect(copy).toMatchObject({
      name: 'Winter',
      questionCount: 12,
      publishedNumber: null,
    })
    const started = await send('POST', '/tenants/northside/inspections', {
      buildingId: 'n-4',
      checklistId: copy.id,
    })
    expect(started.status).toBe(404)
    // The copy belongs to this company only.
    expect(
      (await send('GET', `/tenants/harbour/checklists/${copy.id}`)).status,
    ).toBe(403)
  })
})

describe('the demo data', () => {
  it('has only inspections that people could have submitted', async () => {
    await signIn('aino')
    const lists: ChecklistSummary[] = await (
      await send('GET', '/tenants/northside/checklists')
    ).json()
    expect(lists.map(({ hasChanges }) => hasChanges)).toEqual([false, false])

    const names = new Set<string>()
    for (const page of [1, 2]) {
      const { items }: InspectionPage = await (
        await send('GET', `/tenants/northside/inspections?page=${page}`)
      ).json()
      for (const { id } of items) {
        const { sections, answers, checklist }: Inspection = await (
          await send('GET', `/tenants/northside/inspections/${id}`)
        ).json()
        names.add(checklist.name)
        expect(isComplete(sections, answers)).toBe(true)
        expect(visibleSections(sections, answers).length).toBeGreaterThan(3)
      }
    }
    expect(names.size).toBe(2)
  })
})
