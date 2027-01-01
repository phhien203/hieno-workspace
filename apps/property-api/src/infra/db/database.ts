import type {
  Answer,
  BuildingKind,
  ChecklistSection,
  Role,
} from '@property/api-contract'
import {
  type ColumnType,
  type Generated,
  Kysely,
  PostgresDialect,
  type Transaction,
} from 'kysely'
import pg from 'pg'

/** We write JSON as text, because the driver makes something else of a list. */
type Json<T> = ColumnType<T, string, string>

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
  checklists: {
    id: Generated<string>
    tenant_id: string
    name: string
    sections: Json<ChecklistSection[]>
    version: Generated<number>
    updated_at: Generated<Date>
    published_number: number | null
  }
  checklist_versions: {
    tenant_id: string
    checklist_id: string
    number: number
    name: string
    sections: Json<ChecklistSection[]>
    published_at: Generated<Date>
    publisher_name: string
  }
  inspections: {
    id: Generated<string>
    tenant_id: string
    building_id: string
    inspector_subject: string
    inspector_name: string
    checklist_name: string
    checklist_number: number
    started_at: Generated<Date>
    submitted_at: Date | null
    version: Generated<number>
    last_save_id: string | null
    sections: Json<ChecklistSection[]>
    answers: Json<Answer[]>
  }
  photos: {
    id: Generated<string>
    tenant_id: string
    inspection_id: string
    bytes: Buffer
    created_at: Generated<Date>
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
