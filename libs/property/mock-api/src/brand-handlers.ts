import type { Brand, BrandUpdate } from '@property/api-contract'
import { brandSteps, isReadable, parseColor } from '@property/brand-colors'
import { http, HttpResponse } from 'msw/http'
import { conflict, invalid, notFound, refuse } from './backend'
import { TENANTS } from './companies'
import type { MockStore } from './store'

const MAX_LOGO = 200_000
// Not an SVG, which can hold scripts.
const PNG = /^data:image\/png;base64,[A-Za-z0-9+/]+=*$/

const isLogo = (logo: unknown) =>
  logo === null ||
  (typeof logo === 'string' && logo.length <= MAX_LOGO && PNG.test(logo))

export function brandHandlers(store: MockStore) {
  return [
    http.put('*/api/tenants/:tenant/brand', async ({ params, request }) => {
      const refusal = refuse(store, params['tenant'], 'brand.update')
      if (refusal) return refusal
      const tenant = TENANTS.find(({ slug }) => slug === params['tenant'])
      if (!tenant) return notFound()

      const current = store.brandOf(tenant)
      const update = (await request.json()) as BrandUpdate
      const color = parseColor(String(update.color))
      if (!color || !isReadable(color) || !isLogo(update.logo)) return invalid()
      if (update.version !== current.version) return conflict()

      const brand: Brand = {
        ...brandSteps(color),
        logoUrl: update.logo ?? current.logoUrl,
        version: current.version + 1,
      }
      store.saveBrand(tenant.slug, brand)
      return HttpResponse.json(brand)
    }),
  ]
}
