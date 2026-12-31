import type { Building, BuildingPage } from '@property/api-contract'
import { pageOf } from './page-of'

const collator = new Intl.Collator('fi')

/** Searches, sorts and pages, as the database will do later. */
export function listBuildings(
  buildings: readonly Building[],
  query: URLSearchParams,
): BuildingPage {
  const search = (query.get('search') ?? '').trim().toLocaleLowerCase()
  const found = buildings.filter(({ name, street, postalCode, city }) =>
    `${name} ${street} ${postalCode} ${city}`
      .toLocaleLowerCase()
      .includes(search),
  )

  const direction = query.get('order') === 'descending' ? -1 : 1
  const sort = query.get('sort')
  const column = sort === 'city' || sort === 'lastInspectedOn' ? sort : 'name'
  found.sort(
    (a, b) =>
      direction * collator.compare(a[column] ?? '', b[column] ?? '') ||
      collator.compare(a.name, b.name),
  )

  return pageOf(found, query)
}
