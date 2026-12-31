import { brandSteps } from '@property/brand-colors'
import type { DemoUser, Permission, Role, Tenant } from '@property/api-contract'

export const TENANTS: readonly Tenant[] = [
  {
    slug: 'northside',
    name: 'Northside Care',
    brand: {
      version: 1,
      logoUrl: '/demo-logos/northside.svg',
      ...brandSteps('#0b5c4a'),
    },
  },
  {
    slug: 'harbour',
    name: 'Harbour Property Services',
    brand: {
      version: 1,
      logoUrl: '/demo-logos/harbour.svg',
      ...brandSteps('#a63c00'),
    },
  },
]

export const PERMISSIONS: Record<Role, readonly Permission[]> = {
  admin: [
    'building.read',
    'building.create',
    'building.update',
    'inspection.read',
    'inspection.perform',
    'brand.update',
    'checklist.manage',
  ],
  inspector: ['building.read', 'inspection.read', 'inspection.perform'],
}

interface MockUser extends DemoUser {
  /** The role in each company, by slug. */
  readonly roles: Readonly<Record<string, Role>>
}

export const USERS: readonly MockUser[] = [
  {
    id: 'aino',
    name: 'Aino Virtanen',
    description: 'Admin at Northside Care, inspector at Harbour',
    roles: { northside: 'admin', harbour: 'inspector' },
  },
  {
    id: 'mikko',
    name: 'Mikko Laine',
    description: 'Inspector at Northside Care',
    roles: { northside: 'inspector' },
  },
  {
    id: 'sofia',
    name: 'Sofia Lindberg',
    description: 'Admin at Harbour Property Services',
    roles: { harbour: 'admin' },
  },
]
