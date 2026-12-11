# Design Hub Foundation

Design Hub is a reusable internal workspace for product teams to plan design projects across quarters, keep project context together, and assess UX health before release.

Foundation provides the shell, portfolio health, cards and table views, search and filters, planning, project editing, UX Ship Checker, attention and prototype freshness, and optional capacity/workload management. It uses one shared Supabase backend whose `products` table is the tenancy root; normal project reads and writes are scoped by the configured product slug.

Foundation is not a product Hub. A product Hub configures its identity, connects to shared Supabase, owns its projects and prototypes, and owns its deployment configuration. Product prototypes live in `src/projects/**` in the product repository, not in this pristine Foundation.

## Run locally

```bash
npm ci
npm run dev
```

The default development mode is intentionally empty and makes no network requests or database changes. It displays the Template shell with an intentional zero-project state. To connect a local product Hub, copy `.env.example` to ignored `.env.local`, provide browser-safe Supabase values, set `VITE_DESIGN_HUB_DATA_MODE=supabase`, and configure the product identity in the product-owned root [`design-hub.config.ts`](design-hub.config.ts).

See [product onboarding](docs/product-onboarding.md), [architecture](docs/architecture.md), [database contract](docs/database.md), [product contract](docs/product-contract.md), [upgrade strategy](docs/upgrade-strategy.md), and [verification strategy](docs/verification-strategy.md).

## Product onboarding and migration

Before creating a new Product Design Hub or migrating an existing product repository, AI coding agents and Product UX leads must read:

1. **[AI Start Here — Product Design Hub Adoption / Migration](docs/AI_PRODUCT_DESIGN_HUB_START_HERE.md)**
2. **[Product Design Hub Adoption & Migration Runbook](docs/PRODUCT_DESIGN_HUB_ADOPTION_AND_MIGRATION.md)**

These documents are the canonical onboarding/cutover procedure. Normal product onboarding must **not modify shared Design Hub Foundation behavior** unless a Foundation change is explicitly approved.
