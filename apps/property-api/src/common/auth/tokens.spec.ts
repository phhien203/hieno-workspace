import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { SignJWT, exportJWK, generateKeyPair } from 'jose'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { type TokenReader, createTokenReader } from './tokens.ts'

const keycloak = createServer((_request, response) => {
  response.setHeader('content-type', 'application/json')
  response.statusCode = isDown ? 500 : 200
  response.end(JSON.stringify({ keys: [publicKey] }))
})
let isDown = false
let publicKey: object
let privateKey: Awaited<ReturnType<typeof generateKeyPair>>['privateKey']
let issuer: string
let read: TokenReader

const GOOD = { typ: 'Bearer', name: 'Ada', aud: 'property-api' }

function sign(change: object = {}, key = privateKey) {
  const now = Math.floor(Date.now() / 1000)
  return new SignJWT({
    iss: issuer,
    sub: 'ada',
    exp: now + 60,
    ...GOOD,
    ...change,
  })
    .setProtectedHeader({ alg: 'RS256', kid: 'one' })
    .sign(key)
}

beforeAll(async () => {
  const pair = await generateKeyPair('RS256', { extractable: true })
  privateKey = pair.privateKey
  publicKey = { ...(await exportJWK(pair.publicKey)), kid: 'one', alg: 'RS256' }
  await new Promise<void>((done) => keycloak.listen(0, done))
  issuer = `http://localhost:${(keycloak.address() as AddressInfo).port}`
  read = createTokenReader(issuer)
})
afterAll(() => void keycloak.close())

it('reads who a good token is about', async () => {
  expect(await read(await sign())).toEqual({ subject: 'ada', name: 'Ada' })
})

it.each([
  ['for another API', { aud: 'other' }],
  ['of another issuer', { iss: 'http://evil' }],
  ['that has ended', { exp: 1 }],
  ['without an end', { exp: undefined }],
  ['that is an ID token', { typ: 'ID' }],
])('refuses a token %s', async (_, change) => {
  expect(await read(await sign(change))).toBeUndefined()
})

it('refuses a token with another signature, or none', async () => {
  const other = await generateKeyPair('RS256')
  expect(await read(await sign({}, other.privateKey))).toBeUndefined()

  const [, payload] = (await sign()).split('.')
  const header = Buffer.from('{"alg":"none"}').toString('base64url')
  expect(await read(`${header}.${payload}.`)).toBeUndefined()
  expect(await read('nonsense')).toBeUndefined()
})

it('does not call a token bad when Keycloak is down', async () => {
  isDown = true
  const token = await sign()
  await expect(createTokenReader(issuer)(token)).rejects.toMatchObject({
    status: 503,
  })
  isDown = false
})
