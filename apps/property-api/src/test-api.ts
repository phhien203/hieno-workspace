import type { AddressInfo } from 'node:net'
import { createLogger } from '@property/http-server'
import { createApp } from './app.ts'
import { connect } from './infra/db/database.ts'

export const HOUSE = {
  name: 'House',
  kind: 'office',
  street: 'Street 1',
  postalCode: '00100',
  city: 'Helsinki',
}

const QUESTION = {
  id: 'roof',
  question: 'The roof is whole',
  help: '',
  type: 'check',
  isRequired: true,
  severity: 'urgent',
  options: [],
  unit: '',
  min: null,
  max: null,
  askWhen: null,
}
/** The second question is only asked after a fault in the first. */
export const SECTIONS = [
  {
    id: 'outside',
    title: 'Outside',
    buildingKinds: [],
    items: [
      QUESTION,
      {
        ...QUESTION,
        id: 'where',
        question: 'Where?',
        type: 'text',
        askWhen: { itemId: 'roof', values: ['fail'] },
      },
    ],
  },
]

/**
 * The API with a real database, for tests. It has two companies of its own, so it does not touch the
 * demo data. Each has the people `admin-<slug>` and `inspector-<slug>`.
 *
 * @param name Different for each file, because they run at the same time.
 */
export async function startTestApi(name: string) {
  const owner = connect(process.env['OWNER_DATABASE_URL'] ?? '')
  const database = connect(process.env['DATABASE_URL'] ?? '')
  // A token is only the name of the person here. tokens.spec.ts is about real ones.
  const server = createApp({
    database,
    logger: createLogger('test', 'silent'),
    readToken: async (token) => ({ subject: token, name: token }),
  }).listen(0)
  const base = `http://localhost:${(server.address() as AddressInfo).port}/api`
  const slugs = [`test-${name}-a`, `test-${name}-b`] as const

  const clean = () =>
    owner.deleteFrom('tenants').where('slug', 'in', slugs).execute()
  await clean()
  for (const slug of slugs) {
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
  }

  /** Sends JSON, or a photo when the body has bytes. */
  async function send(
    person: string,
    method: string,
    path: string,
    body?: object,
  ) {
    const isPhoto = body instanceof Uint8Array
    const response = await fetch(base + path, {
      method,
      headers: {
        authorization: `Bearer ${person}`,
        'content-type': isPhoto ? 'image/jpeg' : 'application/json',
      },
      ...(body && {
        body: isPhoto ? new Uint8Array(body) : JSON.stringify(body),
      }),
    })
    const isJson = response.headers.get('content-type')?.includes('json')
    return {
      status: response.status,
      body: isJson
        ? JSON.parse(await response.text())
        : new Uint8Array(await response.arrayBuffer()),
    }
  }

  return {
    base,
    owner,
    database,
    slugs,
    send,
    /** Adds a building. Gives its id. */
    async addBuilding(slug: string, change: object = {}): Promise<string> {
      const path = `/tenants/${slug}/buildings`
      const house = { ...HOUSE, ...change }
      return (await send(`admin-${slug}`, 'POST', path, house)).body.id
    },
    /** Adds a checklist with `SECTIONS`, and publishes it. Gives its id. */
    async addChecklist(slug: string, sections: object = SECTIONS) {
      const admin = `admin-${slug}`
      const path = `/tenants/${slug}/checklists`
      const { id } = (
        await send(admin, 'POST', path, { name: 'Round', copyOf: null })
      ).body
      await send(admin, 'PUT', `${path}/${id}`, {
        name: 'Round',
        sections,
        version: 1,
      })
      await send(admin, 'POST', `${path}/${id}/publication`, { version: 2 })
      return id as string
    },
    async stop() {
      server.close()
      await clean()
      await Promise.all([owner.destroy(), database.destroy()])
    },
  }
}

export const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 1])
