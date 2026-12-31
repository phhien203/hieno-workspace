import type { BuildingKind, Role } from '@property/api-contract'
import {
  type Generated,
  Kysely,
  PostgresDialect,
  type Transaction,
} from 'kysely'
import pg from 'pg'

export interface Tables {
  tenants: {
    id: Generated<string>
    slug: string
    name: string
    brand_version: Generated<number>
    logo_url: string
    color: string
    color_dark: string
    color_medium_light: string
    color_light: string
  }
  memberships: { subject: string; tenant_id: string; role: Role }
  buildings: {
    id: Generated<string>
    tenant_id: string
    name: string
    kind: BuildingKind
    street: string
    postal_code: string
    city: string
    last_inspected_on: string | null
    version: Generated<number>
  }
}

export type Database = Kysely<Tables>
export type Work = Transaction<Tables>

// A date without a time stays the text that it is.
pg.types.setTypeParser(pg.types.builtins.DATE, (text) => text)

export function connect(connectionString: string): Database {
  return new Kysely<Tables>({
    dialect: new PostgresDialect({
      pool: new pg.Pool({ connectionString, max: 10 }),
    }),
  })
}
