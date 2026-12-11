# Design Hub Foundation

This repository is the reusable Design Hub shell for DigiCert product teams. It has no product projects, prototypes, deployment identity, or seed data.

- Shared code may contain the shell, generic UI, domain logic, shared data contracts, Supabase repository integration, and verification.
- Product-owned code belongs outside Foundation upgrades: `src/projects/**`, product assets, product data imports, product-specific database extensions, and deployment configuration.
- **Normal product work:** `src/projects/<project-slug>/**`. An AI coding agent working on a product prototype should modify only that project workspace unless the task explicitly requires a shared Foundation change.
- **Shared Design Hub work:** `src/app`, `src/components`, `src/domain`, `src/features`, `src/lib`, `src/pages`, and `src/styles` are Foundation-owned. Change them intentionally for reusable Foundation improvements, not ordinary product implementation.
- Project metadata is database-backed. Components must use `src/lib/supabase/` and `src/domain/`; do not call `supabase.from(...)` from a component.
- The shared backend tenancy root is `products`. All normal project reads and writes must carry the configured product slug.
- Keep the shell’s dense internal-tool UX. Product prototypes must follow the local Strata/Dcone guidance in `docs/strata/`.
- Do not add static project fallbacks, product mock data, or a product-specific Vite route to Foundation.
- Do not change a remote Supabase project, deploy, push, or add credentials unless explicitly asked.
