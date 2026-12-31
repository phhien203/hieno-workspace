import { createLogger, runServer } from '@property/http-server'
import { createClient } from 'redis'
import { createApp } from './app.ts'
import { readEnv } from './config/env.ts'
import { createKeycloak } from './infra/keycloak.ts'
import { valkeyStorage } from './infra/valkey-storage.ts'

const env = readEnv()
const logger = createLogger('property-bff')

const valkey = createClient({
  url: env.VALKEY_URL,
  // Fail at once when it is away, instead of keeping requests waiting.
  disableOfflineQueue: true,
})
valkey.on('error', (error) => logger.error({ err: error }, 'valkey'))
await valkey.connect()

const publicUrl = new URL(env.PUBLIC_URL)
runServer(
  createApp({
    publicUrl,
    apiUrl: new URL(env.API_URL),
    storage: valkeyStorage(valkey),
    key: env.SESSION_KEY,
    keycloak: createKeycloak({
      issuer: new URL(env.ISSUER_URL),
      clientId: env.CLIENT_ID,
      clientSecret: env.CLIENT_SECRET,
      callback: new URL('/auth/callback', publicUrl),
    }),
    appFolder: env.APP_FOLDER,
    logger,
  }),
  { host: env.HOST, port: env.PORT },
  logger,
  () => valkey.close(),
)
