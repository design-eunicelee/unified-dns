# AI Start Here — Product Design Hub Adoption / Migration

Read this file first whenever a Product UX lead asks to create, adopt, upgrade, or migrate a Product Design Hub.

Then read the full canonical runbook:

```text
docs/PRODUCT_DESIGN_HUB_ADOPTION_AND_MIGRATION.md
```

## Non-negotiable rule

**Do not modify shared Design Hub Foundation behavior during normal product onboarding/migration unless the user explicitly approves a Foundation change.**

Product prototype work belongs under `src/projects/<project-slug>/**` wherever practical. Existing working prototype paths may be preserved during migration when moving them would risk routes/history/active work.

## Step 1 — Determine onboarding type

Ask exactly this first:

> Are you starting a fresh Product Design Hub, or are you migrating an existing Design Hub / roadmap / prototype repository that your team already uses?

### Fresh

Use when no active Design Hub must be preserved.

Collect:

- official product name / short name / slug
- product UX lead
- all available roadmap sources for Q1/Q2/Q3/Q4 or equivalent
- Jira/Figma/prototype/PRD/research sources
- any existing prototype repository/code
- desired repo identity `<product>-design-hub`

Then follow **Part A** of the full runbook.

### Migration

Before changing anything, perform a read-only audit of:

- repository/remote/default branch
- `main` and `production`
- Git status / ahead-behind
- branches and open PRs
- prototype routes
- dependencies/toolchain
- Vite/build configuration
- current roadmap/static data
- Vercel identity/deployment
- product-specific docs/AI rules

Preserve current data and working product code before integrating Foundation.

Then follow **Part B** of the full runbook.

## Step 2 — Build the data manifest before Supabase

Never import raw roadmap data directly.

Recover as much trustworthy data as possible from:

- Confluence
- Jira
- existing static roadmap data
- Git history
- prototypes
- Figma
- product docs

Create:

```text
<product>-import-ready.json
<product>-source-matrix.csv
<product>-import-ready-summary.md
```

Unknown fields stay null.

Do not invent:

- owners
- email addresses
- status
- estimate days
- priority
- UX ratings
- prototype freshness
- links

Do not use current Jira status as historical roadmap status.

Do not convert size into estimate days.

Do not import legacy UX scores as UX Ship Checker assessments.

## Step 3 — Prepare DB handoff, do not request production access

Product teams normally do not receive shared production Supabase credentials.

Prepare a handoff package for the central Design Hub owner containing:

- product bootstrap
- people reconciliation (`REUSE / CREATE / REVIEW`)
- approved import manifest
- scoped RPC/import runner
- read-only verification queries
- rollback boundary
- schema migration SQL only when genuinely required

Prefer product-scoped shared RPCs over direct project table writes.

Never expose/request DB passwords, service-role keys, DATABASE_URL, npm tokens, GitHub tokens, or Vercel credentials in chat.

## Step 4 — Foundation integration

Use the current canonical Foundation release/tag, not another product repository, as the source of shared Design Hub code.

Keep the product technical stack aligned with the current Foundation baseline unless a proven product compatibility blocker requires an exception.

Preserve product-specific dependencies and prototype routes.

Validate the Hub first in an empty-product state before importing real data.

## Step 5 — Validate before production

Required gates:

- clean install
- build
- lint
- design check
- product verifier
- existing prototype route smoke
- empty Product Hub smoke
- disposable current-schema import
- exact import counts
- idempotent rerun
- product isolation

Do not fix unrelated historical prototype debt as part of cutover unless it blocks launch.

## Step 6 — Freeze only for final cutover

Do most migration work before freeze.

During freeze:

```text
no pushes
no merges
no new main work
no Vercel changes by others
no repo identity changes by others
```

Then:

```text
fetch frozen origin/main
reconcile integration branch
verify again
push verified main to old repo identity
rename repo
update origin
update existing Vercel project
verify production placeholder
verify protected Product Design Hub
smoke prototypes
end freeze
```

`production` remains the static unavailable/404 placeholder branch. Do not merge `main` into it.

## Step 7 — Stop instead of guessing

Stop and ask the Product UX lead when:

- project identity/ownership is ambiguous
- person identity is ambiguous
- two records may or may not be the same project
- a prototype exists but has no roadmap/owner evidence
- a shared Foundation change appears necessary
- a route/history-breaking cleanup is proposed
- product isolation fails
- import counts differ
- working tree/frozen main changes unexpectedly
- Vercel may expose the internal Hub publicly

Do not ask humans to reconfirm facts already strongly supported by source evidence.

## Definition of Done

A Product Design Hub is ready when:

- product work is preserved
- Foundation contract is integrated
- data provenance is reviewed
- shared DB product scope is correct
- exact import counts are verified
- import is restartable/idempotent
- no fake UX assessments/data exist
- `main` contains the actual Hub
- `production` remains the unavailable placeholder
- Git/Vercel identity is correct
- access remains protected
- prototypes work
- cross-product isolation works
- team receives resume instructions
