import type { DemoUser, Permission, Role, Tenant } from '@property/api-contract'

export const TENANTS: readonly Tenant[] = [
  {
    slug: 'northside',
    name: 'Northside Care',
    brand: {
      logoUrl: '/demo-logos/northside.svg',
      color: '#0b5c4a',
      colorDark: '#07382d',
      colorMediumLight: '#b5dbd0',
      colorLight: '#e6f3ef',
    },
  },
  {
    slug: 'harbour',
    name: 'Harbour Property Services',
    brand: {
      logoUrl: '/demo-logos/harbour.svg',
      color: '#a63c00',
      colorDark: '#5e2200',
      colorMediumLight: '#f6cfb5',
      colorLight: '#fdf0e8',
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
