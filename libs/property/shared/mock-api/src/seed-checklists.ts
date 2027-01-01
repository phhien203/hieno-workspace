import type { ChecklistSection } from '@property/api-contract'
import { QUICK, YEARLY } from '@property/demo-data'
import type { StoredChecklist } from './stored-checklist'

function published(
  id: string,
  name: string,
  demoSections: readonly ChecklistSection[],
  publisherName: string,
): StoredChecklist {
  const sections = [...demoSections]
  const publishedAt = '2026-05-04T07:00:00.000Z'
  return {
    id,
    name,
    sections,
    version: 1,
    updatedAt: publishedAt,
    published: { number: 1, publishedAt, publisherName, name, sections },
  }
}

export function seedChecklists(): Record<string, StoredChecklist[]> {
  return {
    northside: [
      published('yearly', 'Yearly inspection', YEARLY, 'Aino Virtanen'),
      published('quick', 'Quick round', QUICK, 'Aino Virtanen'),
    ],
    harbour: [published('round', 'Basic round', QUICK, 'Sofia Lindberg')],
  }
}
