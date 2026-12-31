import { readSettings } from '@property/http-server'
import { z } from 'zod'

const Env = z.object({
  HOST: z.string().default('0.0.0.0'),
  PORT: z.coerce.number().int(),
  DATABASE_URL: z.url(),
  ISSUER_URL: z.url(),
})

export const readEnv = () => readSettings(Env)
