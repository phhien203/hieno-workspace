import type { Permission, Role } from '@property/api-contract'
import { HttpProblem } from '@property/http-server'
import { sql } from 'kysely'
import type { Database, Work } from '../../infra/db/database.ts'
import type { Person } from '../auth/tokens.ts'

/**
 * What people can do with each role. It has only what this API can do so far, so the app does not
 * offer the rest.
 */
export const PERMISSIONS: Readonly<Record<Role, readonly Permission[]>> = {
  admin: [
    'building.read',
    'building.create',
    'building.update',
    'inspection.read',
    'inspection.perform',
    'checklist.manage',
  ],
  inspector: ['building.read', 'inspection.read', 'inspection.perform'],
}

/** A transaction that sees the companies of this person, and nothing in them. */
export function asPerson<T>(
  database: Database,
  { subject }: Person,
  work: (transaction: Work) => Promise<T>,
): Promise<T> {
  return database.transaction().execute(async (transaction) => {
    await setLocal(transaction, 'app.subject', subject)
    return work(transaction)
  })
}

/**
 * A transaction that sees one company, when this person has the permission there. The policies in
 * the database hide the rows of all others, also when a query forgets to ask for the company.
 */
export function inCompany<T>(
  database: Database,
  person: Person,
  slug: string,
  permission: Permission,
  work: (transaction: Work, tenantId: string) => Promise<T>,
): Promise<T> {
  return asPerson(database, person, async (transaction) => {
    const membership = await transaction
      .selectFrom('memberships')
      .innerJoin('tenants', 'tenants.id', 'memberships.tenant_id')
      .select(['tenants.id', 'memberships.role'])
      .where('tenants.slug', '=', slug)
      .where('memberships.subject', '=', person.subject)
      .executeTakeFirst()
    // The same answer for a company that does not exist, so nobody can find out which do.
    if (!membership || !PERMISSIONS[membership.role].includes(permission)) {
      throw new HttpProblem(
        403,
        'forbidden',
        'You cannot do this in this company',
      )
    }
    await setLocal(transaction, 'app.tenant_id', membership.id)
    return work(transaction, membership.id)
  })
}

/** It ends with the transaction, so the next one on this connection does not have it. */
function setLocal(transaction: Work, name: string, value: string) {
  return sql`select set_config(${name}, ${value}, true)`.execute(transaction)
}
