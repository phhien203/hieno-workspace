import type { ChecklistItem, ChecklistSection } from '@property/api-contract'

/** The questions that are different, by their text. */
export interface ChecklistChanges {
  readonly added: readonly string[]
  readonly changed: readonly string[]
  readonly removed: readonly string[]
  /** The titles of sections that are new, gone, or have another title or other buildings. */
  readonly sections: readonly string[]
  /** Whether questions or sections that stay are in another place. */
  readonly isReordered: boolean
}

const itemsOf = (sections: readonly ChecklistSection[]) =>
  sections.flatMap(({ items }) => items)

export function changesBetween(
  before: readonly ChecklistSection[],
  after: readonly ChecklistSection[],
): ChecklistChanges {
  const old = new Map(itemsOf(before).map((item) => [item.id, item]))
  const now = new Map(itemsOf(after).map((item) => [item.id, item]))
  const texts = (items: Iterable<ChecklistItem>) =>
    [...items].map(({ question }) => question)

  const added = texts([...now.values()].filter(({ id }) => !old.has(id)))
  const removed = texts([...old.values()].filter(({ id }) => !now.has(id)))
  const changed = texts(
    [...now.values()].filter((item) => {
      const other = old.get(item.id)
      return other && !isSame(item, other)
    }),
  )
  return {
    added,
    changed,
    removed,
    sections: changedSections(before, after),
    isReordered: !isSame(orderOf(before, after), orderOf(after, before)),
  }
}

const settingsOf = ({ title, buildingKinds }: ChecklistSection) => ({
  title,
  buildingKinds,
})

function changedSections(
  before: readonly ChecklistSection[],
  after: readonly ChecklistSection[],
): string[] {
  const old = new Map(before.map((each) => [each.id, each]))
  const now = new Set(after.map(({ id }) => id))
  return [
    ...after.filter((section) => {
      const other = old.get(section.id)
      return !other || !isSame(settingsOf(section), settingsOf(other))
    }),
    ...before.filter(({ id }) => !now.has(id)),
  ].map(({ title }) => title)
}

/** The sections and questions that the others have too, each question with its section. */
function orderOf(
  sections: readonly ChecklistSection[],
  others: readonly ChecklistSection[],
): string[][] {
  const sectionIds = new Set(others.map(({ id }) => id))
  const itemIds = new Set(itemsOf(others).map(({ id }) => id))
  return sections.flatMap(({ id, items }) => [
    ...(sectionIds.has(id) ? [[id]] : []),
    ...items
      .filter((item) => itemIds.has(item.id))
      .map((item) => [id, item.id]),
  ])
}

/** Compares plain data. The order of the properties does not matter. */
export function isSame(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false

  const [left, right] = [Object.entries(a), new Map(Object.entries(b))]
  return (
    left.length === right.size &&
    left.every(([key, value]) => isSame(value, right.get(key)))
  )
}
