import { type Kysely, sql } from 'kysely'

export async function up(database: Kysely<unknown>): Promise<void> {
  await sql`
    -- The references below include the company, so a row can never belong to a row of another one.
    alter table buildings add unique (tenant_id, id);

    -- The name and sections are the draft. published_number is the version that inspectors use.
    create table checklists (
      id uuid primary key default gen_random_uuid(),
      tenant_id uuid not null references tenants on delete cascade,
      name text not null,
      sections jsonb not null,
      version integer not null default 1,
      updated_at timestamptz not null default now(),
      published_number integer,
      unique (tenant_id, id)
    );

    create table checklist_versions (
      tenant_id uuid not null,
      checklist_id uuid not null,
      number integer not null,
      name text not null,
      sections jsonb not null,
      published_at timestamptz not null default now(),
      publisher_name text not null,
      primary key (checklist_id, number),
      foreign key (tenant_id, checklist_id)
        references checklists (tenant_id, id) on delete cascade
    );

    -- The inspector is a person in Keycloak, whose name we cannot look up here. The sections are
    -- those of the checklist at the start.
    create table inspections (
      id uuid primary key default gen_random_uuid(),
      tenant_id uuid not null,
      building_id uuid not null,
      inspector_subject text not null,
      inspector_name text not null,
      checklist_name text not null,
      checklist_number integer not null,
      started_at timestamptz not null default now(),
      submitted_at timestamptz,
      version integer not null default 1,
      last_save_id text,
      sections jsonb not null,
      answers jsonb not null,
      unique (tenant_id, id),
      foreign key (tenant_id, building_id)
        references buildings (tenant_id, id) on delete cascade
    );
    create index on inspections (tenant_id, (coalesce(submitted_at, started_at)));
    create index on inspections (building_id);
    -- A person has one draft for each building, also when two requests start one at once.
    create unique index on inspections (building_id, inspector_subject)
      where submitted_at is null;

    create table photos (
      id uuid primary key default gen_random_uuid(),
      tenant_id uuid not null,
      inspection_id uuid not null,
      bytes bytea not null,
      created_at timestamptz not null default now(),
      foreign key (tenant_id, inspection_id)
        references inspections (tenant_id, id) on delete cascade
    );
    create index on photos (tenant_id);
    create index on photos (inspection_id);

    alter table checklists enable row level security;
    create policy own on checklists
      using (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);

    alter table checklist_versions enable row level security;
    create policy own on checklist_versions
      using (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);

    alter table inspections enable row level security;
    create policy own on inspections
      using (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);

    alter table photos enable row level security;
    create policy own on photos
      using (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);

    grant select, insert, update on checklists, inspections to property_api;
    -- Nobody changes a version after its publication.
    grant select, insert on checklist_versions to property_api;
    grant select, insert, delete on photos to property_api;
  `.execute(database)
}

export async function down(database: Kysely<unknown>): Promise<void> {
  await sql`
    drop table photos, inspections, checklist_versions, checklists;
    alter table buildings drop constraint buildings_tenant_id_id_key;
  `.execute(database)
}
