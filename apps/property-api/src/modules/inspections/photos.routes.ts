import { HttpProblem } from '@property/http-server'
import { Router, raw } from 'express'
import { idOf, invalid, notFound } from '../../common/requests.ts'
import { inCompany } from '../../common/tenancy/companies.ts'
import type { Database } from '../../infra/db/database.ts'
import { lockDraft } from './drafts.ts'
import { addPhoto, findPhoto } from './photos.repository.ts'

/** The browser makes photos smaller, to some hundred kilobytes. */
const readPhoto = raw({ type: 'image/jpeg', limit: '2mb' })

/** Every JPEG starts with these bytes. */
const JPEG = Buffer.from([0xff, 0xd8, 0xff])

export function photoRoutes(database: Database): Router {
  const router = Router()

  router.post(
    '/tenants/:tenant/inspections/:id/photos',
    readPhoto,
    async (request, response) => {
      const photoId = await inCompany(
        database,
        request.person,
        request.params['tenant'] as string,
        'inspection.perform',
        async (transaction, tenantId) => {
          const { id } = await lockDraft(
            transaction,
            request.person,
            request.params['id'] as string,
          )
          const bytes: unknown = request.body
          if (!Buffer.isBuffer(bytes) || !bytes.subarray(0, 3).equals(JPEG)) {
            throw invalid()
          }
          return addPhoto(transaction, tenantId, id, bytes)
        },
      )
      if (!photoId) {
        throw new HttpProblem(
          507,
          'unavailable',
          'There is no room for the photo',
        )
      }
      response.status(201).json({ id: photoId })
    },
  )

  router.get('/tenants/:tenant/photos/:id', async (request, response) => {
    const photo = await inCompany(
      database,
      request.person,
      request.params.tenant,
      'inspection.read',
      async (transaction) => findPhoto(transaction, idOf(request.params.id)),
    )
    if (!photo) throw notFound()
    response.type('image/jpeg').send(photo)
  })

  return router
}
