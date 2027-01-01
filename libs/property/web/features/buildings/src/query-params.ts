import type { BuildingSort, SortOrder } from '@property/api-contract'

// People can change the address, so anything that we do not know becomes the default.
export const toSearch = (value: string | undefined): string => value ?? ''

export const toSort = (value: string | undefined): BuildingSort =>
  value === 'city' || value === 'lastInspectedOn' ? value : 'name'

export const toOrder = (value: string | undefined): SortOrder =>
  value === 'descending' ? value : 'ascending'

export function toPage(value: string | undefined): number {
  const page = Number(value)
  return Number.isInteger(page) && page > 0 ? page : 1
}
