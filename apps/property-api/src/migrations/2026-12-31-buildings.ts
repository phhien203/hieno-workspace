import { type Kysely, sql } from 'kysely'

export async function up(database: Kysely<unknown>): Promise<void> {
  await sql`
    create table tenants (
      id uuid primary key default gen_random_uuid(),
      slug text not null unique,
      name text not null,
      brand_version integer not null default 1,
      logo_url text not null,
      color text not null,
      color_dark text not null,
      color_medium_light text not null,
      color_light text not null
    );

    -- The subject is the id of a person in Keycloak.
    create table memberships (
      subject text not null,
      tenant_id uuid not null references tenants on delete cascade,
      role text not null check (role in ('admin', 'inspector')),
      primary key (subject, tenant_id)
    );

    create table buildings (
      id uuid primary key default gen_random_uuid(),
      tenant_id uuid not null references tenants on delete cascade,
      name text not null,
      kind text not null check (kind in ('residential', 'office', 'retail', 'public')),
      street text not null,
      postal_code text not null,
      city text not null,
      last_inspected_on date,
      version integer not null default 1
    );
    create index on buildings (tenant_id);

    -- Without the settings of companies.ts, these policies show nothing. An empty setting is what
    -- stays on a connection after a transaction that had one.
    alter table memberships enable row level security;
    create policy own on memberships for select
      using (subject = current_setting('app.subject', true));

    alter table tenants enable row level security;
    create policy own on tenants for select
      using (id in (select tenant_id from memberships));

    alter table buildings enable row level security;
    create policy own on buildings
      using (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);

    grant usage on schema public to property_api;
    grant select on tenants, memberships to property_api;
    grant select, insert, update on buildings to property_api;
  `.execute(database)
}

export async function down(database: Kysely<unknown>): Promise<void> {
  await sql`drop table buildings, memberships, tenants`.execute(database)
}
