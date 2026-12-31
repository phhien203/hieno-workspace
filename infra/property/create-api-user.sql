-- The API does not own the tables, so row-level security applies to it.
create role property_api login password 'dev-only' nosuperuser nobypassrls;
