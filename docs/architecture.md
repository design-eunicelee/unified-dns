# Architecture

The React/Vite shell is product-configured through the product-owned root `design-hub.config.ts`. `src/app/productRepository.ts` is the single application boundary: it selects a development-only empty repository or a product-scoped Supabase repository.

Components never query Supabase directly. `src/lib/supabase/repository.ts` maps database rows to domain models and scopes every project operation with a product slug. `PRODUCT_SCOPE_MISMATCH` is surfaced as a controlled application error. The current shared backend contract is schema 019: `project_quarters.source_size` is preserved as optional raw planning text and remains independent from `estimate_days`. People, planning quarters, and leave are shared reference data. Capacity membership, allocations, and holiday-calendar selection are product-scoped.

The default empty mode exists only in Vite development builds. It returns no projects or people and rejects saves locally. It derives one current planning quarter only to exercise quarter-dependent empty states, including capacity setup; it neither creates a demo product nor falls back to static product data. Production bundles use the Supabase repository.

Vite has one Foundation entry point. Future product repositories may add `src/projects/**` and product-owned entries without altering Foundation shell internals. Foundation contains no prototype discovery routes because it has no prototypes.

Dcone and `react-router-dom` are retained infrastructure: Dcone is imported by the shell and imports the router at runtime. The current shared shell does not import AG Grid or AG Charts; neither is a Foundation dependency. Font Awesome packages are Dcone transitive dependencies and are resolved through the documented private registry when needed.
