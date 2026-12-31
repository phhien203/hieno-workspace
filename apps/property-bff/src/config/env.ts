import { readSettings } from '@property/http-server'
import { z } from 'zod'

const Env = z.object({
  HOST: z.string().default('0.0.0.0'),
  PORT: z.coerce.number().int(),
  PUBLIC_URL: z.url(),
  API_URL: z.url(),
  VALKEY_URL: z.url(),
  ISSUER_URL: z.url(),
  CLIENT_ID: z.string().min(1),
  CLIENT_SECRET: z.string().min(1),
  APP_FOLDER: z.string().optional(),
  SESSION_KEY: z
    .base64()
    .transform((text) => Buffer.from(text, 'base64'))
    .refine((key) => key.length === 32, 'It has to be 32 bytes'),
})

export const readEnv = () => readSettings(Env)
