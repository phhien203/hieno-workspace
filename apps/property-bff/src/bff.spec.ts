import { mkdtempSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { createLogger } from '@property/http-server'
import { SignJWT, exportJWK, generateKeyPair } from 'jose'
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest'
import { createApp } from './app.ts'
import { pathIn } from './modules/auth/auth.routes.ts'
import { createKeycloak } from './infra/keycloak.ts'
import type { Storage } from './infra/valkey-storage.ts'

const portOf = (server: { address(): unknown }) =>
  (server.address() as AddressInfo).port

// Keycloak, as far as we use it.
const keys = await generateKeyPair('RS256', { extractable: true })
const keycloak = {
  accessSeconds: 300,
  nonce: '',
  refreshes: 0,
  signOuts: 0,
  answer: 'good' as 'good' | 'ended' | 'down',
  beforeRefresh: async () => undefined as unknown,
}
const issuerServer = createServer(async (request, response) => {
  let text = ''
  for await (const part of request) text += part
  const body = new URLSearchParams(text)
  const issuer = `http://localhost:${portOf(issuerServer)}`
  const send = (status: number, value: object) => {
    response.writeHead(status, { 'content-type': 'application/json' })
    response.end(JSON.stringify(value))
  }
  if (request.url === '/.well-known/openid-configuration') {
    return send(200, {
      issuer,
      authorization_endpoint: `${issuer}/authorize`,
      token_endpoint: `${issuer}/token`,
      jwks_uri: `${issuer}/keys`,
      end_session_endpoint: `${issuer}/logout`,
      code_challenge_methods_supported: ['S256'],
    })
  }
  if (request.url === '/keys') {
    return send(200, {
      keys: [{ ...(await exportJWK(keys.publicKey)), alg: 'RS256' }],
    })
  }
  if (keycloak.answer === 'down') return send(500, {})
  if (keycloak.answer === 'ended') return send(400, { error: 'invalid_grant' })
  if (request.url === '/logout') {
    keycloak.signOuts++
    response.writeHead(204).end()
    return
  }
  if (body.get('grant_type') === 'refresh_token') {
    keycloak.refreshes++
    await keycloak.beforeRefresh()
  } else if (
    !body.get('code_verifier') ||
    body.get('client_secret') !== 'secret'
  ) {
    return send(400, { error: 'invalid_request' })
  }
  send(200, {
    token_type: 'Bearer',
    access_token: `access-${keycloak.refreshes}`,
    expires_in: keycloak.accessSeconds,
    refresh_token: 'refresh-token',
    refresh_expires_in: 1800,
    id_token: await new SignJWT({ nonce: keycloak.nonce })
      .setProtectedHeader({ alg: 'RS256' })
      .setIssuer(issuer)
      .setAudience('bff')
      .setSubject('ada')
      .setIssuedAt()
      .setExpirationTime('5m')
      .sign(keys.privateKey),
  })
})

// The API answers with what it got, and with the companies of a person.
const apiServer = createServer(async (request, response) => {
  let body = ''
  for await (const part of request) body += part
  response.writeHead(200, {
    'content-type': 'application/json',
    'set-cookie': 'a=b',
  })
  response.end(
    JSON.stringify({
      url: request.url,
      method: request.method,
      headers: request.headers,
      body,
      memberships: ['north', 'south'].map((slug) => ({ tenant: { slug } })),
    }),
  )
})

const stored = new Map<string, string>()
const extended: string[] = []
const storage: Storage = {
  get: async (key) => stored.get(key) ?? null,
  add: async (key, value) => void stored.set(key, value),
  replace: async (key, value) => stored.has(key) && !!stored.set(key, value),
  extend: async (key) => void extended.push(key),
  remove: async (...keys) => keys.forEach((key) => stored.delete(key)),
}
const appFolder = mkdtempSync(path.join(tmpdir(), 'app-'))
writeFileSync(path.join(appFolder, 'index.html'), 'the app')
writeFileSync(path.join(appFolder, 'main-ABCD1234.js'), 'script')
const PUBLIC = new URL('https://app.test')
let base: string
let bff: ReturnType<ReturnType<typeof createApp>['listen']>

beforeAll(async () => {
  for (const each of [issuerServer, apiServer]) {
    await new Promise<void>((done) => each.listen(0, done))
  }
  bff = createApp({
    publicUrl: PUBLIC,
    apiUrl: new URL(`http://localhost:${portOf(apiServer)}`),
    storage,
    key: Buffer.alloc(32, 1),
    keycloak: createKeycloak({
      issuer: new URL(`http://localhost:${portOf(issuerServer)}`),
      clientId: 'bff',
      clientSecret: 'secret',
      callback: new URL('/auth/callback', PUBLIC),
    }),
    appFolder,
    logger: createLogger('test', 'silent'),
  }).listen(0)
  base = `http://localhost:${portOf(bff)}`
})
afterAll(() => {
  for (const each of [issuerServer, apiServer, bff]) each.close()
})
beforeEach(() => {
  stored.clear()
  extended.length = 0
  Object.assign(keycloak, {
    accessSeconds: 300,
    refreshes: 0,
    signOuts: 0,
    answer: 'good',
    beforeRefresh: async () => undefined,
  })
})

const get = (path: string, cookie = '', init: RequestInit = {}) =>
  fetch(base + path, {
    redirect: 'manual',
    ...init,
    headers: { cookie, ...init.headers },
  })
const change = (method: string, path: string, cookie: string, body?: string) =>
  get(path, cookie, {
    method,
    headers: { 'x-requested-by': 'property-inspections' },
    ...(body && { body }),
  })
const choose = (slug: unknown, cookie: string) =>
  get('/api/session/tenant', cookie, {
    method: 'PUT',
    headers: {
      'x-requested-by': 'property-inspections',
      'content-type': 'application/json',
    },
    body: JSON.stringify({ slug }),
  })
const cookieOf = (response: Response, name: string) =>
  response.headers
    .getSetCookie()
    .find((each) => each.startsWith(`__Host-property-${name}=`)) ?? ''

async function start(returnTo = '/t/north?a=1') {
  const response = await get(`/auth/login?${new URLSearchParams({ returnTo })}`)
  const page = new URL(response.headers.get('location') ?? '')
  keycloak.nonce = page.searchParams.get('nonce') ?? ''
  return { page, cookie: cookieOf(response, 'sign-in').split(';')[0] ?? '' }
}
async function signIn() {
  const { page, cookie } = await start()
  const response = await get(
    `/auth/callback?code=1&state=${page.searchParams.get('state')}`,
    cookie,
  )
  const whole = cookieOf(response, 'session')
  return { response, whole, session: whole.split(';')[0] ?? '' }
}

it('signs people in, and gives the browser only an id', async () => {
  const { page } = await start()
  expect(page.searchParams.get('code_challenge_method')).toBe('S256')
  expect(page.searchParams.get('redirect_uri')).toBe(
    'https://app.test/auth/callback',
  )

  const { response, whole, session } = await signIn()
  expect(response.headers.get('location')).toBe('/t/north?a=1')
  for (const part of ['HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/']) {
    expect(whole).toContain(part)
  }
  expect(whole).not.toMatch(/Domain|access|refresh/)

  // A copy of the storage has neither the tokens nor the id.
  const copy = JSON.stringify([...stored])
  expect(copy).not.toMatch(/access-|refresh-token/)
  expect(copy).not.toContain(session.split('=')[1])
})

it('sends the token to the API, but not the cookie', async () => {
  const { session } = await signIn()
  await choose('north', session)
  const response = await change(
    'PUT',
    '/api/tenants/north/buildings/1?x=1',
    session,
    '{"a":1}',
  )
  expect(response.headers.get('set-cookie')).toBeNull()
  expect(response.headers.get('cache-control')).toBe('no-store')
  const got = JSON.parse(await response.text())
  expect(got).toMatchObject({
    url: '/api/tenants/north/buildings/1?x=1',
    method: 'PUT',
    body: '{"a":1}',
    headers: { authorization: 'Bearer access-0' },
  })
  expect(got.headers.cookie).toBeUndefined()
})

/** Like `get`, but without tidying up the path before it goes out. */
async function rawStatus(path: string, cookie: string) {
  const { request } = await import('node:http')
  return new Promise((done) =>
    request(base, { path, headers: { cookie } }, (answer) => {
      answer.resume()
      done(answer.statusCode)
    }).end(),
  )
}

it('lets a session work in one company at a time', async () => {
  const { session } = await signIn()
  const status = async (slug: string) =>
    (await get(`/api/tenants/${slug}/buildings`, session)).status
  const both = async () => [await status('north'), await status('south')]
  const active = async () => (await get('/api/session/tenant', session)).json()

  expect(await active()).toEqual({ slug: null })
  expect(await both()).toEqual([409, 409])

  expect((await choose('north', session)).status).toBe(204)
  expect(await active()).toEqual({ slug: 'north' })
  expect(await both()).toEqual([200, 409])
  const refused = await change('PUT', '/api/tenants/south/a', session, '{}')
  expect(await refused.json()).toMatchObject({ code: 'other-tenant' })
  // A path cannot start in one company and end in another.
  expect(
    await rawStatus('/api/tenants/north/../south/buildings', session),
  ).toBe(409)

  await choose('south', session)
  expect(await both()).toEqual([409, 200])
})

it('refuses a company that the person is not in', async () => {
  const { session } = await signIn()
  await choose('north', session)
  expect((await choose('west', session)).status).toBe(403)
  expect((await choose(7, session)).status).toBe(422)
  expect((await choose('south', '')).status).toBe(401)
  const fromElsewhere = await get('/api/session/tenant', session, {
    method: 'PUT',
    body: '{"slug":"south"}',
  })
  expect(fromElsewhere.status).toBe(403)
  expect(await (await get('/api/session/tenant', session)).json()).toEqual({
    slug: 'north',
  })
  // The company goes away with the session.
  await change('DELETE', '/api/session', session)
  expect(stored.size).toBe(0)
})

it('keeps a switch that happens during a refresh', async () => {
  keycloak.accessSeconds = 10
  const { session } = await signIn()
  await choose('north', session)
  const started = Promise.withResolvers<void>()
  const finished = Promise.withResolvers<void>()
  keycloak.beforeRefresh = () => {
    started.resolve()
    return finished.promise
  }
  const other = get('/api/session', session)
  await started.promise
  const switched = choose('south', session)
  finished.resolve()
  await Promise.all([other, switched])
  keycloak.accessSeconds = 300
  keycloak.beforeRefresh = async () => undefined
  expect(await (await get('/api/session/tenant', session)).json()).toEqual({
    slug: 'south',
  })
  // The choice lives as long as the new tokens.
  expect(extended.some((key) => key.includes('tenant'))).toBe(true)
})

it('refuses a sign-in that this browser did not start', async () => {
  const { page, cookie } = await start()
  const state = page.searchParams.get('state')
  const other = await get('/auth/callback?code=1&state=other', cookie)
  expect(other.headers.get('location')).toContain('/sign-in?failed=true')
  const without = await get(`/auth/callback?code=1&state=${state}`)
  expect(without.headers.get('location')).toBe('/')
  const forged = await get(
    `/auth/callback?code=1&state=${state}`,
    `${cookie.slice(0, -4)}AAAA`,
  )
  expect(forged.headers.get('location')).toBe('/')
  keycloak.nonce = 'other'
  const replayed = await get(`/auth/callback?code=1&state=${state}`, cookie)
  expect(replayed.headers.get('location')).toContain('failed')
  expect(stored.size).toBe(0)
})

it('ends the old session when somebody signs in again', async () => {
  const { session } = await signIn()
  const again = await get('/auth/login', session)
  const page = new URL(again.headers.get('location') ?? '')
  keycloak.nonce = page.searchParams.get('nonce') ?? ''
  await get(
    `/auth/callback?code=1&state=${page.searchParams.get('state')}`,
    cookieOf(again, 'sign-in').split(';')[0],
  )
  expect(stored.size).toBe(1)
  expect((await get('/api/session', session)).status).toBe(401)
})

it.each([
  ['/t/a?b=1#c', '/t/a?b=1#c'],
  ['https://app.test/t', '/t'],
  ['https://evil.test', '/'],
  ['//evil.test', '/'],
  ['/\\evil.test', '/'],
  ['/.//evil.test', '/'],
  ['/x/..//evil.test', '/'],
  ['javascript:alert(1)', '/'],
  [undefined, '/'],
])('returns to %s as %s', (wanted, expected) => {
  expect(pathIn(PUBLIC, wanted)).toBe(expected)
})

it('gets one new token for requests at the same time', async () => {
  keycloak.accessSeconds = 10
  const { session } = await signIn()
  keycloak.accessSeconds = 300
  const all = await Promise.all(
    Array.from({ length: 5 }, () => get('/api/session', session)),
  )
  for (const each of all) {
    expect(JSON.parse(await each.text()).headers.authorization).toBe(
      'Bearer access-1',
    )
  }
  await get('/api/session', session)
  expect(keycloak.refreshes).toBe(1)
})

it('ends with the session in Keycloak, but not when Keycloak is down', async () => {
  keycloak.accessSeconds = 10
  const { session } = await signIn()
  keycloak.answer = 'down'
  expect((await get('/api/session', session)).status).toBe(503)
  expect(stored.size).toBe(1)
  keycloak.answer = 'ended'
  expect((await get('/api/session', session)).status).toBe(401)
  expect(stored.size).toBe(0)
})

it('signs out here and in Keycloak', async () => {
  const { session } = await signIn()
  keycloak.answer = 'down'
  expect((await change('DELETE', '/api/session', session)).status).toBe(503)
  expect(stored.size).toBe(1)

  keycloak.answer = 'good'
  const done = await change('DELETE', '/api/session', session)
  expect([done.status, keycloak.signOuts, stored.size]).toEqual([204, 1, 0])
  expect(cookieOf(done, 'session')).toContain('1970')
  expect((await get('/api/session', session)).status).toBe(401)
})

it('does not bring a session back that ends during a refresh', async () => {
  keycloak.accessSeconds = 10
  const { session } = await signIn()
  keycloak.beforeRefresh = async () => stored.clear()
  expect((await get('/api/session', session)).status).toBe(401)
  expect(stored.size).toBe(0)
})

it('refuses changes from other sites, and paths outside the API', async () => {
  const { session } = await signIn()
  expect(
    (await get('/api/tenants/north/buildings', session, { method: 'POST' }))
      .status,
  ).toBe(403)
  expect(
    (await get('/api/session', session, { method: 'DELETE' })).status,
  ).toBe(403)
  expect((await get('/api/demo-users', session)).status).toBe(404)
  expect(await rawStatus('/api/tenants/%2e%2e/%2e%2e/health', session)).toBe(
    404,
  )
})

it('serves the app, but never instead of an answer or a file', async () => {
  const page = await get('/t/north/buildings?a=1')
  expect(await page.text()).toBe('the app')
  expect(page.headers.get('cache-control')).toBe('no-cache')
  expect(page.headers.get('content-security-policy')).toContain("'self'")

  const script = await get('/main-ABCD1234.js')
  expect(script.headers.get('cache-control')).toContain('immutable')
  for (const path of ['/main-GONE1234.js', '/api/other', '/auth/other']) {
    expect((await get(path)).status).toBe(404)
  }
})
