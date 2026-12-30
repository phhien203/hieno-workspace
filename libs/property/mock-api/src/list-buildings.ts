import type { Building, BuildingPage } from '@property/api-contract'

const PAGE_SIZE = 10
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

  const pageCount = Math.max(1, Math.ceil(found.length / PAGE_SIZE))
  const wanted = Math.trunc(Number(query.get('page') ?? 1)) || 1
  const page = Math.min(Math.max(1, wanted), pageCount)
  return {
    items: found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    page,
    pageCount,
    total: found.length,
  }
}
