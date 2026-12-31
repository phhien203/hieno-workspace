import type { Building, BuildingKind } from '@property/api-contract'

type Row = readonly [
  name: string,
  kind: BuildingKind,
  street: string,
  postalCode: string,
  city: string,
  lastInspectedOn: string | null,
]

const NORTHSIDE: readonly Row[] = [
  [
    'Birch House',
    'residential',
    'Koivutie 4',
    '00700',
    'Helsinki',
    '2026-12-12',
  ],
  [
    'Rowan Court',
    'residential',
    'Pihlajatie 11',
    '00270',
    'Helsinki',
    '2026-11-30',
  ],
  [
    'Spruce Tower',
    'residential',
    'Kuusikuja 2',
    '02210',
    'Espoo',
    '2026-10-08',
  ],
  ['Pine Terrace', 'residential', 'Mäntytie 19', '01300', 'Vantaa', null],
  [
    'Alder Yard',
    'residential',
    'Leppätie 7',
    '00800',
    'Helsinki',
    '2026-09-21',
  ],
  ['Maple Offices', 'office', 'Vaahterakatu 1', '02600', 'Espoo', '2026-12-01'],
  [
    'Northgate Centre',
    'retail',
    'Pohjoiskatu 30',
    '01350',
    'Vantaa',
    '2026-08-17',
  ],
  ['Hillside School', 'public', 'Mäkitie 5', '00630', 'Helsinki', '2026-12-18'],
  ['Meadow Library', 'public', 'Niittytie 3', '02230', 'Espoo', '2026-07-02'],
  ['Lakeview Homes', 'residential', 'Järvitie 22', '02940', 'Espoo', null],
  ['Forest Row', 'residential', 'Metsätie 14', '01450', 'Vantaa', '2026-11-05'],
  [
    'Granite Block',
    'residential',
    'Kalliotie 8',
    '00530',
    'Helsinki',
    '2026-10-27',
  ],
  ['Station Offices', 'office', 'Asematie 6', '01300', 'Vantaa', '2026-06-15'],
  [
    'Mill Lofts',
    'residential',
    'Myllytie 10',
    '00920',
    'Helsinki',
    '2026-12-03',
  ],
  ['Corner Market', 'retail', 'Kulmakatu 2', '00170', 'Helsinki', null],
  [
    'Orchard Homes',
    'residential',
    'Omenatie 9',
    '02760',
    'Espoo',
    '2026-09-09',
  ],
  [
    'Heather Court',
    'residential',
    'Kanervatie 16',
    '01360',
    'Vantaa',
    '2026-11-19',
  ],
  [
    'Clocktower House',
    'office',
    'Kellokuja 1',
    '00520',
    'Helsinki',
    '2026-05-28',
  ],
  ['Brookside', 'residential', 'Purotie 13', '02320', 'Espoo', '2026-12-09'],
  ['Upland Day Care', 'public', 'Ylätie 4', '00690', 'Helsinki', '2026-10-14'],
  [
    'Juniper House',
    'residential',
    'Katajatie 21',
    '01390',
    'Vantaa',
    '2026-08-30',
  ],
  ['Willow Court', 'residential', 'Pajutie 5', '00780', 'Helsinki', null],
  [
    'Ridge Apartments',
    'residential',
    'Harjutie 12',
    '00500',
    'Helsinki',
    '2026-11-11',
  ],
]

const HARBOUR: readonly Row[] = [
  ['Harbour 12', 'office', 'Rantatie 12', '20100', 'Turku', '2026-12-15'],
  ['Pier Warehouse', 'retail', 'Laiturikatu 3', '20200', 'Turku', null],
  [
    'Anchor Flats',
    'residential',
    'Ankkurikuja 8',
    '20810',
    'Turku',
    '2026-10-02',
  ],
  [
    'Sailmaker Yard',
    'residential',
    'Purjetie 5',
    '21100',
    'Naantali',
    '2026-11-23',
  ],
  [
    'Lighthouse Hotel',
    'retail',
    'Majakkatie 1',
    '21100',
    'Naantali',
    '2026-09-13',
  ],
  [
    'Shipyard Offices',
    'office',
    'Telakkakatu 17',
    '20240',
    'Turku',
    '2026-07-29',
  ],
  ['Gull Terrace', 'residential', 'Lokkitie 9', '20900', 'Turku', null],
  ['Ferry Terminal', 'public', 'Satamakatu 40', '20100', 'Turku', '2026-12-20'],
  ['Island School', 'public', 'Saaritie 6', '20960', 'Turku', '2026-08-06'],
  [
    'Compass House',
    'residential',
    'Kompassikuja 2',
    '20880',
    'Turku',
    '2026-11-02',
  ],
  [
    'Seawall Homes',
    'residential',
    'Merimuurintie 15',
    '21110',
    'Naantali',
    '2026-10-19',
  ],
  ['Customs House', 'office', 'Tullikatu 4', '20100', 'Turku', '2026-06-24'],
]

function toBuildings(prefix: string, rows: readonly Row[]): Building[] {
  return rows.map(
    ([name, kind, street, postalCode, city, lastInspectedOn], index) => ({
      id: `${prefix}-${index + 1}`,
      name,
      kind,
      street,
      postalCode,
      city,
      lastInspectedOn,
      version: 1,
    }),
  )
}

/** Gives new data each time, by the slug of the company. */
export function seedBuildings(): Record<string, Building[]> {
  return {
    northside: toBuildings('n', NORTHSIDE),
    harbour: toBuildings('h', HARBOUR),
  }
}
