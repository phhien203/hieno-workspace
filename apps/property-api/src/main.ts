import { createLogger, readSettings, runServer } from '@property/http-server'
import { z } from 'zod'
import { createApp } from './app.ts'
import { connect } from './database.ts'
import { createTokenReader } from './tokens.ts'

const settings = readSettings(
  z.object({
    HOST: z.string().default('0.0.0.0'),
    PORT: z.coerce.number().int(),
    DATABASE_URL: z.url(),
    ISSUER_URL: z.url(),
  }),
)
const logger = createLogger('property-api')
const database = connect(settings.DATABASE_URL)

runServer(
  createApp({
    database,
    readToken: createTokenReader(settings.ISSUER_URL),
    logger,
  }),
  { host: settings.HOST, port: settings.PORT },
  logger,
  () => database.destroy(),
)
