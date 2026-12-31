import type { Session } from '@property/api-contract'
import { Router } from 'express'
import { PERMISSIONS, asPerson } from '../../common/tenancy/companies.ts'
import type { Database } from '../../infra/db/database.ts'

export function sessionRoutes(database: Database): Router {
  const router = Router()

  router.get('/session', async ({ person }, response) => {
    const rows = await asPerson(database, person, (transaction) =>
      transaction
        .selectFrom('memberships')
        .innerJoin('tenants', 'tenants.id', 'memberships.tenant_id')
        .selectAll('tenants')
        .select('memberships.role')
        .where('memberships.subject', '=', person.subject)
        .orderBy('tenants.name')
        .execute(),
    )
    response.json({
      user: { id: person.subject, name: person.name },
      memberships: rows.map((row) => ({
        tenant: {
          slug: row.slug,
          name: row.name,
          brand: {
            version: row.brand_version,
            logoUrl: row.logo_url,
            color: row.color,
            colorDark: row.color_dark,
            colorMediumLight: row.color_medium_light,
            colorLight: row.color_light,
          },
        },
        role: row.role,
        permissions: [...PERMISSIONS[row.role]],
      })),
    } satisfies Session)
  })

  return router
}
