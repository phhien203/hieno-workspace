const PAGE_SIZE = 10

/** One page of a list. After the last page, it gives the last page. */
export function pageOf<T>(all: readonly T[], query: URLSearchParams) {
  const pageCount = Math.max(1, Math.ceil(all.length / PAGE_SIZE))
  const wanted = Math.trunc(Number(query.get('page') ?? 1)) || 1
  const page = Math.min(Math.max(1, wanted), pageCount)
  return {
    items: all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    page,
    pageCount,
    total: all.length,
  }
}
