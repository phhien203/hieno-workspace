import { z } from 'zod'

export const PAGE_SIZE = 10

/** The number of a page in an address. What makes no sense gives the first page. */
export const PageNumber = z.coerce.number().int().min(1).max(1_000_000).catch(1)

/** Where the rows of a page start. After the last page, it gives the last page. */
export function pageAt(total: number, wanted: number) {
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const page = Math.min(wanted, pageCount)
  return { page, pageCount, offset: (page - 1) * PAGE_SIZE }
}
