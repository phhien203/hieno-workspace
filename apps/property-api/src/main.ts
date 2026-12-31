import { createLogger, runServer } from '@property/http-server'
import { createApp } from './app.ts'
import { createTokenReader } from './common/auth/tokens.ts'
import { readEnv } from './config/env.ts'
import { connect } from './infra/db/database.ts'

const env = readEnv()
const logger = createLogger('property-api')
const database = connect(env.DATABASE_URL)

runServer(
  createApp({
    database,
    readToken: createTokenReader(env.ISSUER_URL),
    logger,
  }),
  { host: env.HOST, port: env.PORT },
  logger,
  () => database.destroy(),
)
