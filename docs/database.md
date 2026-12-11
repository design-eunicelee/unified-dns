# Shared database contract

Foundation expects the shared Design Hub schema at **migration 019, multi-product foundation**. This is a compatibility declaration, not a migration to run from this repository.

`products` is the tenancy root. A configured product slug resolves one active product and scopes projects, project quarters, links, attention, UX assessments, project writes, allocations, and capacity commands. Controlled RPCs reject mismatched or inactive product context with `PRODUCT_SCOPE_MISMATCH`.

The shared/global objects are people, quarters, and person leave. Holiday calendars are reusable shared objects; `product_capacity_settings` selects a calendar for each product. Capacity membership is product × quarter × person.

`project_quarters.source_size` is optional historical/raw quarter planning text. It is independent from `estimate_days`; Foundation neither derives estimates from source size nor constrains either field from the other. Project create commands may omit it, while edit commands preserve an existing value when omitted; explicit `null` clears it and a supplied string replaces it.

The current production schema evolved through historical migrations and imports. Do not replay that history for a new product. A clean executable baseline has not been generated here because it must be derived and reviewed from the live shared schema without inventing or applying DDL. The recommended next step is a separately reviewed, schema-only baseline export that excludes historical imports/backfills and seeds no product.
