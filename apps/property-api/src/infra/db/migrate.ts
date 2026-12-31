import { promises as fs } from 'node:fs'
import path from 'node:path'
import { readSettings } from '@property/http-server'
import { FileMigrationProvider, Migrator } from 'kysely/migration'
import { z } from 'zod'
import { connect } from './database.ts'

const { OWNER_DATABASE_URL } = readSettings(
  z.object({ OWNER_DATABASE_URL: z.url() }),
)
const database = connect(OWNER_DATABASE_URL)
const { error, results = [] } = await new Migrator({
  db: database,
  provider: new FileMigrationProvider({
    fs,
    path,
    migrationFolder: path.join(import.meta.dirname, 'migrations'),
  }),
}).migrateToLatest()
await database.destroy()

for (const { migrationName, status } of results) {
  console.log(`${status}: ${migrationName}`)
}
if (error) throw error
