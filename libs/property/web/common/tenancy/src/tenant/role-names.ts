import type { Role } from '@property/api-contract'

export const ROLE_NAMES: Readonly<Record<Role, string>> = {
  admin: 'Admin',
  inspector: 'Inspector',
}
