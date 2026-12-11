# Product contract

A consuming product configures the product-owned root `design-hub.config.ts`: a stable product slug, display names, shell copy, and feature flags. Operational project data remains in shared Supabase; the product configuration must not contain projects, people, roadmap rows, prototype URLs, or static fallbacks.

`features.capacity` retains Capacity & Workload code while letting a product keep it unavailable until capacity data and a holiday calendar are configured. The neutral Foundation default is `false`.

Foundation requires shared schema 019. Its quarter contract carries optional `source_size` as historical/raw planning text; it does not derive `estimate_days` from that text or treat it as a controlled size taxonomy.

Product-owned extensions belong outside Foundation: `src/projects/**`, product assets, imports, product-only migrations/extensions, and deployment configuration. They must never be overwritten by a Foundation upgrade.

New product prototypes should use `src/projects/<project-slug>/` with an explicit product-owned entry point or route. Foundation does not discover or route prototypes automatically; this keeps a pristine shell valid when no prototype exists.
