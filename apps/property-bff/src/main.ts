import { createLogger, readSettings, runServer } from '@property/http-server'
import { createClient } from 'redis'
import { z } from 'zod'
import { createApp } from './app.ts'
import { createKeycloak } from './keycloak.ts'
import { valkeyStorage } from './storage.ts'

const settings = readSettings(
  z.object({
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
  }),
)
const logger = createLogger('property-bff')

const valkey = createClient({
  url: settings.VALKEY_URL,
  // Fail at once when it is away, instead of keeping requests waiting.
  disableOfflineQueue: true,
})
valkey.on('error', (error) => logger.error({ err: error }, 'valkey'))
await valkey.connect()

const publicUrl = new URL(settings.PUBLIC_URL)
runServer(
  createApp({
    publicUrl,
    apiUrl: new URL(settings.API_URL),
    storage: valkeyStorage(valkey),
    key: settings.SESSION_KEY,
    keycloak: createKeycloak({
      issuer: new URL(settings.ISSUER_URL),
      clientId: settings.CLIENT_ID,
      clientSecret: settings.CLIENT_SECRET,
      callback: new URL('/auth/callback', publicUrl),
    }),
    appFolder: settings.APP_FOLDER,
    logger,
  }),
  { host: settings.HOST, port: settings.PORT },
  logger,
  () => valkey.close(),
)
