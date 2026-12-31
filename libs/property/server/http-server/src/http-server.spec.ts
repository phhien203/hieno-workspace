import type { AddressInfo } from 'node:net'
import express from 'express'
import { expect, it } from 'vitest'
import { z } from 'zod'
import {
  HttpProblem,
  createLogger,
  handleErrors,
  identifyRequests,
  noSuchRoute,
  readSettings,
} from './index.ts'

it('explains problems, but not our mistakes', async () => {
  const app = express()
  app.use(identifyRequests(createLogger('test', 'silent')))
  app.get('/known', () => {
    throw new HttpProblem(409, 'conflict', 'Too late')
  })
  app.get('/mistake', () => {
    throw new Error('the password is x')
  })
  app.use(express.json(), noSuchRoute, handleErrors)
  const server = app.listen(0)
  const url = `http://localhost:${(server.address() as AddressInfo).port}`

  const known = await fetch(`${url}/known`)
  expect([known.status, await known.json()]).toEqual([
    409,
    { code: 'conflict', message: 'Too late' },
  ])
  const mistake = await fetch(`${url}/mistake`)
  expect(mistake.status).toBe(500)
  expect(await mistake.text()).not.toContain('password')
  expect((await fetch(`${url}/other`)).status).toBe(404)
  const broken = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{',
  })
  expect(broken.status).toBe(400)
  server.close()
})

it('does not start with a wrong setting', () => {
  const schema = z.object({ PORT: z.coerce.number() })
  expect(readSettings(schema, { PORT: '1' })).toEqual({ PORT: 1 })
  expect(() => readSettings(schema, {})).toThrow(/PORT/)
})
