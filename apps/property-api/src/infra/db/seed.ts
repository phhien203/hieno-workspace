import type {
  BuildingKind,
  ChecklistSection,
  Role,
} from '@property/api-contract'
import { sectionsFor, withoutHidden } from '@property/checklist-rules'
import { QUICK, YEARLY, demoAnswers } from '@property/demo-data'
import { readSettings } from '@property/http-server'
import { z } from 'zod'
import { type Work, connect } from './database.ts'

// The ids of infra/property/property-realm.json. Noora belongs to no company.
const AINO = '11111111-1111-4111-8111-111111111111'
const MIKKO = '22222222-2222-4222-8222-222222222222'
const SOFIA = '33333333-3333-4333-8333-333333333333'
const NAMES: Readonly<Record<string, string>> = {
  [AINO]: 'Aino Virtanen',
  [MIKKO]: 'Mikko Laine',
  [SOFIA]: 'Sofia Lindberg',
}

type Row = readonly [
  string,
  BuildingKind,
  string,
  string,
  string,
  string | null,
]

/* prettier-ignore */
const NORTHSIDE: readonly Row[] = [
  ['Birch House', 'residential', 'Koivutie 4', '00700', 'Helsinki', '2026-12-12'],
  ['Rowan Court', 'residential', 'Pihlajatie 11', '00270', 'Helsinki', '2026-11-30'],
  ['Spruce Tower', 'residential', 'Kuusikuja 2', '02210', 'Espoo', '2026-10-08'],
  ['Pine Terrace', 'residential', 'Mäntytie 19', '01300', 'Vantaa', null],
  ['Alder Yard', 'residential', 'Leppätie 7', '00800', 'Helsinki', '2026-09-21'],
  ['Maple Offices', 'office', 'Vaahterakatu 1', '02600', 'Espoo', '2026-12-01'],
  ['Northgate Centre', 'retail', 'Pohjoiskatu 30', '01350', 'Vantaa', '2026-08-17'],
  ['Hillside School', 'public', 'Mäkitie 5', '00630', 'Helsinki', '2026-12-18'],
  ['Meadow Library', 'public', 'Niittytie 3', '02230', 'Espoo', '2026-07-02'],
  ['Lakeview Homes', 'residential', 'Järvitie 22', '02940', 'Espoo', null],
  ['Forest Row', 'residential', 'Metsätie 14', '01450', 'Vantaa', '2026-11-05'],
  ['Granite Block', 'residential', 'Kalliotie 8', '00530', 'Helsinki', '2026-10-27'],
]
/* prettier-ignore */
const HARBOUR: readonly Row[] = [
  ['Harbour 12', 'office', 'Rantatie 12', '20100', 'Turku', '2026-12-15'],
  ['Pier Warehouse', 'retail', 'Laiturikatu 3', '20200', 'Turku', null],
  ['Anchor Flats', 'residential', 'Ankkurikuja 8', '20810', 'Turku', '2026-10-02'],
]

const COMPANIES = [
  {
    slug: 'northside',
    name: 'Northside Care',
    colors: {
      color: '#0b5c4a',
      color_dark: '#07372c',
      color_medium_light: '#b6cec9',
      color_light: '#e7efed',
    },
    roles: { [AINO]: 'admin', [MIKKO]: 'inspector' },
    buildings: NORTHSIDE,
    publisher: AINO,
    checklists: [
      { name: 'Quick round', sections: QUICK, isYearly: false },
      { name: 'Yearly inspection', sections: YEARLY, isYearly: true },
    ],
  },
  {
    slug: 'harbour',
    name: 'Harbour Property Services',
    colors: {
      color: '#a63c00',
      color_dark: '#642400',
      color_medium_light: '#e4c5b3',
      color_light: '#f6ece6',
    },
    roles: { [AINO]: 'inspector', [SOFIA]: 'admin' },
    buildings: HARBOUR,
    publisher: SOFIA,
    checklists: [{ name: 'Basic round', sections: QUICK, isYearly: false }],
  },
] satisfies readonly {
  roles: Record<string, Role>
  checklists: readonly DemoChecklist[]
  [key: string]: unknown
}[]

interface DemoChecklist {
  readonly name: string
  readonly sections: readonly ChecklistSection[]
  readonly isYearly: boolean
}

const { OWNER_DATABASE_URL } = readSettings(
  z.object({ OWNER_DATABASE_URL: z.url() }),
)
const database = connect(OWNER_DATABASE_URL)

/**
 * Puts the demo data back. It removes everything else, unless we ask it to leave a database with
 * companies alone.
 */
await database.transaction().execute(async (transaction) => {
  if (process.argv.includes('--only-when-empty')) {
    const any = await transaction
      .selectFrom('tenants')
      .select('id')
      .limit(1)
      .executeTakeFirst()
    if (any) return
  }
  await transaction.deleteFrom('tenants').execute()
  for (const company of COMPANIES) {
    const { slug, name, colors, roles, buildings, publisher, checklists } =
      company
    const { id } = await transaction
      .insertInto('tenants')
      .values({ slug, name, logo_url: `/demo-logos/${slug}.svg`, ...colors })
      .returning('id')
      .executeTakeFirstOrThrow()
    await transaction
      .insertInto('memberships')
      .values(
        Object.entries(roles).map(([subject, role]) => ({
          subject,
          role,
          tenant_id: id,
        })),
      )
      .execute()
    const rows = await transaction
      .insertInto('buildings')
      .values(
        buildings.map(
          ([name, kind, street, postal_code, city, last_inspected_on]) => ({
            name,
            kind,
            street,
            postal_code,
            city,
            last_inspected_on,
            tenant_id: id,
          }),
        ),
      )
      .returning(['id', 'kind', 'last_inspected_on'])
      .execute()
    for (const checklist of checklists) {
      await publish(transaction, id, checklist, NAMES[publisher] ?? '')
    }
    await inspect(transaction, id, rows, Object.keys(roles), checklists)
  }
})
await database.destroy()

async function publish(
  transaction: Work,
  tenantId: string,
  { name, sections }: DemoChecklist,
  publisherName: string,
) {
  const publishedAt = new Date('2026-05-04T07:00:00Z')
  const values = {
    tenant_id: tenantId,
    name,
    sections: JSON.stringify(sections),
  }
  const { id } = await transaction
    .insertInto('checklists')
    .values({ ...values, updated_at: publishedAt, published_number: 1 })
    .returning('id')
    .executeTakeFirstOrThrow()
  await transaction
    .insertInto('checklist_versions')
    .values({
      ...values,
      checklist_id: id,
      number: 1,
      published_at: publishedAt,
      publisher_name: publisherName,
    })
    .execute()
}

/** Gives each building with a date the inspection that explains the date. */
async function inspect(
  transaction: Work,
  tenantId: string,
  buildings: readonly {
    id: string
    kind: BuildingKind
    last_inspected_on: string | null
  }[],
  inspectors: readonly string[],
  checklists: readonly DemoChecklist[],
) {
  for (const [index, building] of buildings.entries()) {
    const checklist = checklists[index % checklists.length]
    const inspector = inspectors[index % inspectors.length]
    const day = building.last_inspected_on
    if (!day || !checklist || !inspector) continue

    const sections = sectionsFor(checklist.sections, building.kind)
    const answers = demoAnswers(sections, index, checklist.isYearly)
    await transaction
      .insertInto('inspections')
      .values({
        tenant_id: tenantId,
        building_id: building.id,
        inspector_subject: inspector,
        inspector_name: NAMES[inspector] ?? '',
        checklist_name: checklist.name,
        checklist_number: 1,
        started_at: new Date(`${day}T08:00:00Z`),
        submitted_at: new Date(`${day}T09:30:00Z`),
        sections: JSON.stringify(sections),
        answers: JSON.stringify(withoutHidden(sections, answers)),
      })
      .execute()
  }
}
