# Product Design Hub Adoption & Migration Runbook

> **Purpose**  
> This is the canonical onboarding and migration guide for Product UX leads and AI coding agents adopting the DigiCert Design Hub Foundation.
>
> Use this document for **every new Product Design Hub**, whether the product is starting fresh or migrating from an existing Design Hub/repository.

---

## 1. Read this before making any change

The Design Hub Foundation is shared infrastructure. Product teams consume it; they do **not** casually redesign or fork it.

### Mandatory rules

1. **Do not change shared Design Hub Foundation behavior during product onboarding unless the user explicitly approves a Foundation change.**
2. **Do not rewrite shared components just to make product onboarding easier.** Adapt product-owned code around the Foundation contract.
3. **Do not modify production Supabase directly from an AI session unless the Product UX lead explicitly authorizes the exact operation.**
4. **Do not ask for Supabase secrets, database passwords, service-role keys, npm tokens, GitHub tokens, or Vercel credentials in chat.**
5. **Do not invent roadmap data, owners, estimates, status, links, UX ratings, dates, or people identities.** Unknown data stays null / not available.
6. **Do not create duplicate people by guessing identity from a similar name.** Prefer verified corporate email where available; otherwise require review when ambiguous.
7. **Do not import legacy UX scores as Design Hub UX Ship Checker assessments.** New assessments begin as Not assessed unless genuine canonical assessment history exists.
8. **Do not use current Jira status as historical roadmap status.** Jira may be supplementary evidence only.
9. **Do not derive exact estimate days from S/M/L size.** Preserve source size separately from estimate.
10. **Do not merge `main` into `production`.** The `production` branch is only the static unavailable/404 Vercel placeholder.
11. **Do not move or rewrite existing product prototypes merely for architectural neatness if it risks routes, Git history, active work, or deployment behavior.**
12. **Do not continue a cutover if the codebase is not frozen, the working tree is dirty, active main work is missing, or validation gates fail.**

If an AI agent is unsure whether a requested change belongs to the Foundation or to the product, it should **stop and ask the user before modifying Foundation-owned paths**.

---

## 2. Foundation ownership model

### Foundation-owned shared areas

These are shared Design Hub implementation areas and should only change as intentional Foundation work:

```text
src/app/**
src/components/**
src/domain/**
src/features/**
src/lib/**
src/pages/**
src/styles/**
foundation.manifest.json
shared Design Hub docs / verification tooling
```

### Product-owned areas

Normal product/prototype work belongs under:

```text
src/projects/<project-slug>/**
```

Product-owned areas also include, where applicable:

```text
design-hub.config.ts
product-specific prototype assets
product-only compatibility paths
product-specific import/cutover tooling
product-specific deployment identity/configuration
product-only historical migration/import evidence
```

Existing product repositories may temporarily retain legacy product-owned paths if moving them would create unnecessary migration risk. Those paths must be recorded as protected product-owned paths in `foundation.manifest.json` or the product compatibility documentation.

### AI rule

For normal project work, an AI agent should default to modifying **only the relevant product project folder**. It should not touch Foundation-owned paths unless the task explicitly requires a shared Design Hub change.

---

## 3. First decision: Fresh Design Hub or Migration?

The AI agent must determine this before changing code.

### Ask the Product UX lead

**Question 1:** Are you already using a Design Hub or roadmap/prototype repository for this product?

Choose one path:

### Path A — Fresh Design Hub

Use when the product has no current Design Hub implementation.

This may still include existing prototypes, Figma files, Jira projects, Confluence roadmaps, or another product repository. “Fresh” only means there is no existing Design Hub that must be preserved.

### Path B — Existing Design Hub migration

Use when the team already has a Design Hub / roadmap UI / prototype repository that people actively use.

The migration must preserve:

- Git history
- active branches
- project/prototype work
- existing routes where practical
- deployment behavior
- roadmap/project metadata
- team workflow
- product-specific dependencies
- current work that has not yet merged

Never replace an active repository with a clean Foundation copy without first proving that no history, data, routes, or active work will be lost.

---

# PART A — FRESH DESIGN HUB

## 4. Fresh Design Hub intake

Before implementation, collect the following.

### Product identity

Ask:

- Official product name
- Short product name
- Desired repository name, normally `<product>-design-hub`
- Product slug, normally lowercase stable identifier such as `platform`, `stm`, `dns`
- Product UX lead / primary owner

Do not invent product naming if the team has an established official name.

### Roadmap sources

Ask for all available roadmap sources, ideally the full current year / planning cycle:

- Confluence roadmap pages
- Jira epics/issues
- spreadsheets
- product planning docs
- existing static roadmap JSON/TS data
- PM planning docs
- Git/prototype history
- Figma links
- research/docs

Ask specifically for **all quarters available**, not just the current quarter.

For each project, recover where available:

- project name
- summary/problem
- goal
- status
- blocked state
- priority by quarter
- source size by quarter
- exact estimate days by quarter
- designer
- PM
- Content
- Dev lead / contributors
- prototype link
- Figma link
- UX Jira
- PM/engineering Jira
- PRD
- research/docs
- prototype/design freshness date
- quarter membership
- archived/inactive state

Missing fields must remain null / unavailable.

### Project code sources

Ask whether product prototype/code already exists elsewhere.

If yes, identify:

- repository
- project folders
- routes/HTML entries
- dependencies
- build tooling
- Vercel/deployment behavior
- active branches/PRs

Do not automatically move existing implementations until route/history risk is understood.

---

## 5. Fresh Design Hub repository creation

Use the canonical Foundation repository/tag as the source of truth.

At the time this guide was written, the approved Foundation baseline is:

```text
digicert-design/design-hub
design-hub-v1.0.0-candidate.3
shared schema >= 019
```

**Always verify the current Foundation release/tag before onboarding.** Do not assume the value above is still latest.

### Branch contract

Every new Product Design Hub must have:

```text
main
production
```

#### `main`

Contains the real Product Design Hub and integrated product work.

Normal workflow:

```text
task/content branch
        ↓
project branch
        ↓
main
```

#### `production`

Contains only the minimal static Vercel unavailable/404 placeholder.

It is **not** a promotion branch.

There is no normal:

```text
main → production
```

The production placeholder should be lightweight and should not require Supabase, Dcone, or the full Design Hub dependency tree unless technically unavoidable.

### New project code

All new prototype/project implementation should go under:

```text
src/projects/<project-slug>/**
```

---

## 6. Product configuration

Create product configuration from the Foundation contract.

Conceptually:

```ts
product.slug = '<product-slug>'
product.name = '<official name>'
product.shortName = '<short name>'
shell.title = '<Product> Design Hub'
features.capacity = false // default unless explicitly enabled
```

Do not put these in product config:

- project data
- people
- credentials
- Supabase secrets
- roadmap records
- deployment secrets

Capacity should start disabled unless the product team explicitly wants to manage team capacity, leave, and allocation in the Hub.

---

# PART B — EXISTING DESIGN HUB / REPOSITORY MIGRATION

## 7. Migration audit before changing anything

The AI agent must begin with a **read-only audit**.

Inspect:

- repository identity
- current branch
- remote/default branch
- `main`
- `production`
- branch count
- open PRs
- working tree
- ahead/behind state
- build tooling
- Vite entries/routes
- dependencies
- prototype/project paths
- deployment config
- Vercel identity
- static roadmap data
- docs / AI guidance

### Classify existing files

Use these categories:

1. **Product/prototype work to preserve**
2. **Infrastructure needed by product work**
3. **Legacy/static roadmap data**
4. **Shared-looking code that should not automatically override Foundation**
5. **Generated/temp**
6. **Historical/reference**
7. **Uncertain — requires owner decision**

Do not start Foundation integration until this inventory exists.

---

## 8. Preserve the current repository when practical

Default recommendation for an active Design Hub/product prototype repository:

> **Evolve and rename the existing repository instead of creating a brand-new repo with disconnected history.**

This preserves:

- Git history
- branches
- open PRs
- prototype implementation
- team habits
- existing links where practical

Use a new repository only when the current repository is genuinely unsuitable and the migration plan explicitly preserves required history/work.

### Example

```text
old: digicert-design/pla-2026-q3
new: digicert-design/platform-design-hub
```

Rename only during the final cutover, after local Foundation integration and verification pass.

---

## 9. Foundation integration strategy

Never replace the product repository wholesale with Foundation.

Think:

```text
existing product work
+
canonical Foundation shared shell
=
Product Design Hub
```

### Preserve product work

Existing working routes/prototypes win inside product-owned areas.

If existing code is outside `src/projects/**`, either:

- move it only when safe, or
- temporarily protect the legacy path and document it

Do not break URLs or history merely to make the tree look cleaner.

### Adopt Foundation-owned capabilities

Product integrations should normally adopt the current Foundation equivalents for:

- Product Design Hub shell
- Portfolio Health
- Cards/Table
- search/filter
- Project Drawer
- Add/Edit Project
- archive/restore
- UX Ship Checker
- UX Health
- Attention
- prototype freshness
- product-scoped Supabase repository layer
- Capacity implementation behind feature flag
- Foundation ownership manifest
- AI guidance
- verification tooling

---

## 10. Technical stack consistency

Future Foundation releases are much easier when Product Design Hubs stay on the Foundation's shared technical baseline.

### Rule

**Do not independently choose framework/tooling versions for each Product Design Hub.**

Use the current Foundation package/toolchain as the preferred baseline.

At the time this guide was written, validated consumers aligned around:

```text
React 19
Vite 8
TypeScript 6
react-router-dom 7
@digicert/dcone-common-ui 11.x
```

Patch/minor versions must follow the current Foundation package contract rather than this document.

### During migration

Compare product dependencies against Foundation and classify:

```text
FOUNDATION REQUIRED
PRODUCT PROTOTYPE REQUIRED
BOTH
COMPATIBILITY REQUIREMENT
REMOVE
UNCERTAIN
```

Do not remove legitimate product dependencies simply because Foundation does not use them.

Run a genuine clean install. Do not allow an inherited `node_modules` directory to hide missing dependencies.

Verify:

- one intended React runtime
- Dcone resolves correctly
- router resolves correctly
- styled-components / prototype-specific libraries resolve where needed
- no invalid peer tree
- no extraneous package is secretly making the build pass

---

# PART C — ROADMAP DATA RECOVERY & NORMALIZATION

## 11. Build a canonical import manifest before touching Supabase

The AI agent must create a reviewable import dataset first.

Do not import raw Confluence/Jira/static records directly.

### Source hierarchy

Use **field-level provenance**, not one universal winning source.

Examples:

- Confluence may be best for historical quarter priority/estimate
- repo/Git may be best for later implementation evidence
- Figma/prototype may be best for artifact identity
- Jira may provide issue identity/context
- current Jira status is not automatically historical project status

### Deduplication

Model one canonical project with multiple quarter memberships where identity is strong.

Strong identity evidence:

- same UX Jira
- same PM/engineering Jira
- same prototype/Figma
- explicit continuation language
- strong Git/history evidence

Do **not** merge records only because names are similar or because they belong to the same initiative.

### Keep deliverables separate when useful

A broad initiative may contain multiple independently useful Design Hub projects.

Avoid giant umbrella projects if PM/UX teams actually plan and review separate deliverables.

---

## 12. Canonical project data rules

### Status

Use canonical Design Hub status only when mapping is supported.

Known safe examples from validated migrations:

```text
In Progress  → in_progress
In Discovery → discovery
In Dev-Locked → in_dev_locked
Not Started → not_started
```

Unknown/untrusted status should not be invented.

`Blocked` is **not** a status category. It is a separate boolean.

### Priority

Priority is quarter-specific.

Do not create one global priority when the same project changes priority by quarter.

Ambiguous values such as `P2/P3?` should remain null and preserve the source value in provenance/review notes.

### Source size vs estimate

`project_quarters.source_size` stores raw historical planning size.

Examples:

```text
XS
S
M
L
XL
```

It is independent from `estimate_days`.

Do not calculate estimate days from source size.

Migration/schema 019 supports `sourceSize` through scoped create/edit RPCs.

### Prototype freshness

Use only trustworthy project-specific evidence.

Do not use:

- repository HEAD date
- board-wide lastUpdated
- current Jira updated date

Valid evidence may include:

- explicit project update date
- meaningful project-specific prototype commit
- owner-confirmed date

### UX Health

Do not import legacy UX scores as canonical UX Ship Checker assessments.

Initial state should normally be:

```text
Not assessed
```

for UX-required projects without canonical assessment history.

---

## 13. Required import artifacts

Before database execution, create at minimum:

```text
<product>-import-ready.json
<product>-source-matrix.csv
<product>-import-ready-summary.md
```

### Import-ready JSON

Contains only approved records.

Exclude:

- unresolved identity conflicts
- internal UX upskilling/ops if not product roadmap work
- unsupported future-quarter guesses
- prototypes that exist in Git but have no roadmap/owner evidence

### Source matrix

Recommended columns:

```text
canonical_project
quarter
field
value
source
source_reference
confidence
selected_for_import
review_required
notes
```

### Review summary

Include:

- project count
- quarter memberships
- multi-quarter projects
- excluded work
- unresolved ownership
- missing optional-data counts

Do not block launch just because optional metadata is missing.

Wrong project identity/ownership/quarter membership **is** blocking.

Missing content owner, estimate, prototype freshness, PM, etc. can remain null and be improved after launch.

---

# PART D — SHARED SUPABASE HANDOFF

## 14. Product teams do not need direct Supabase access

The shared Design Hub backend is centrally managed.

Product UX leads / their AI agents should prepare a reviewed **database handoff package**, not request production database credentials.

### The AI agent should ask the user for:

- all roadmap sources
- current repository/static roadmap data
- product identity
- known owners/people
- prototype/Figma/Jira/PRD/research links
- historical quarter context

Then produce:

1. approved import manifest
2. source matrix
3. people reconciliation list
4. product bootstrap SQL
5. import runner or RPC payload package
6. verification SQL/read-only queries
7. rollback boundary documentation

The Product UX lead can share this package with the central Design Hub owner for execution.

---

## 15. Shared database model

One shared Supabase backend is used across Product Design Hubs.

`products` is the tenant root.

Conceptually:

```text
TLM Design Hub ────────┐
Platform Design Hub ───┤
STM Design Hub ────────┼── shared Supabase
DNS Design Hub ────────┤
Future Hub ────────────┘

PX Pulse ───────────────── reads shared normalized data later
```

Do not create per-product copies of the shared schema/tables.

Do not create product-specific tables such as `platform_projects` or `tlm_projects`.

Use shared normalized tables scoped by `product_id`.

---

## 16. Product bootstrap package

The product setup package should include an idempotent product bootstrap.

Conceptually:

```text
slug
name
short_name
description
active
```

The bootstrap must:

- create when absent
- accept an exact existing match
- stop on conflicting identity

Do not silently rewrite an existing product row.

---

## 17. People reconciliation package

Use the shared `people` directory.

For every source person classify:

```text
REUSE
CREATE
REVIEW
```

### Identity rules

Verified corporate email exact match:

```text
REUSE
```

Unique exact name without conflicting candidates:

```text
possible REUSE, explicitly marked as name-based
```

No candidate:

```text
CREATE
```

Multiple/ambiguous candidates:

```text
REVIEW
```

Never invent an email address.

Historical/deactivated people may still be valid historical project owners.

---

## 18. Import through scoped RPCs

Prefer the shared product-scoped RPC contract rather than direct table writes.

For project creation, use the current supported scoped `create_project(product_slug, payload)` contract.

The importer should support:

- project
- quarter memberships
- people
- links
- attention where supported
- `sourceSize`
- estimateDays independently

Do not create UX assessments from migration source data.

Do not import Capacity unless the product explicitly opts into Capacity.

### Import status behavior

Use trustworthy source status where safely mapped.

When no supported status exists and the RPC requires one, use a clearly documented import default (for example `not_started`) and record that it is an import default, not historical evidence.

---

## 19. Import runner safety requirements

The recommended execution package must:

- default to dry run
- require explicit production execution flag
- require explicit product slug acknowledgement
- never print credentials
- resolve quarter/person IDs at execution time
- check product identity before writes
- classify every project as:

```text
NOT_PRESENT
ALREADY_MATCHES
CONFLICT
```

Behavior:

```text
NOT_PRESENT → create
ALREADY_MATCHES → skip
CONFLICT → stop
```

The import must be safely restartable.

If project N fails, earlier successfully committed project aggregates remain valid and a rerun safely skips them.

Do not create destructive automatic rollback behavior.

---

## 20. SQL handoff when central DB execution is required

If a schema/RPC change is genuinely needed, the product AI agent must:

1. create the migration SQL locally
2. document exactly what it changes
3. prove backward compatibility
4. validate against a current schema-shaped disposable DB where possible
5. provide privilege matrix
6. provide rollback/failure behavior
7. send the SQL/migration file to the central Design Hub owner

The product team must **not** run unapproved schema migrations themselves.

### Migration rules

- forward-only
- never edit already deployed migrations
- no destructive reset
- no migration history repair unless explicitly coordinated
- migration must preserve scoped RPC product isolation
- `PUBLIC` execution must remain revoked for controlled `SECURITY DEFINER` APIs
- intended caller roles must be explicit
- internal/legacy helpers must remain inaccessible

---

# PART E — LOCAL VALIDATION BEFORE CUTOVER

## 21. Empty Product Hub gate

Before importing real product data, prove the integrated Hub works with an empty product context.

Expected:

```text
<Product> Design Hub
No projects yet
Add project
```

Verify:

- correct product identity
- Portfolio Health zero state
- quarter selector
- Cards/Table controls
- Add Project opens
- no fake UX risk
- Capacity hidden when disabled
- existing product prototypes still work

This separates **Foundation integration problems** from **data import problems**.

---

## 22. Clean technical validation

Run the product repository's current equivalent of:

```text
clean install
build
lint
design check
product verifier
git diff --check
```

Use the product-specific verifier. Do not require the neutral Foundation verifier to pass against a configured product identity.

Classify warnings as:

- migration regression
- pre-existing prototype debt
- non-blocking heuristic warning

Do not expand cutover scope to fix unrelated prototype debt.

---

## 23. Disposable database validation

Before central production import, validate the approved importer against a disposable current-schema database.

Preferred approach:

1. obtain a schema-only snapshot of the current shared backend
2. restore it locally
3. do not replay known historical migration chains if a current-schema snapshot is the approved baseline
4. create local product/reference fixtures
5. execute the exact import mechanism
6. verify exact counts
7. rerun import classification and expect all records to be `ALREADY_MATCHES`
8. verify product isolation
9. connect local Product Design Hub to disposable DB and inspect the real imported portfolio

Do not use production row data in the snapshot.

---

## 24. Required import verification

Verify exact expected values from the approved manifest, including:

- product project count
- quarter membership count
- Q1/Q2/Q3/... breakdown
- no unsupported future quarter
- sourceSize count
- exact estimate count
- status distribution
- people assignment count
- excluded project absence
- UX assessments = 0 unless explicitly approved
- Capacity records = 0 unless feature enabled
- no duplicate project key
- no duplicate project-quarter relationship

Also verify scoped writes reject cross-product mutation with `PRODUCT_SCOPE_MISMATCH` or the current equivalent controlled error.

---

# PART F — CODE FREEZE & CUTOVER

## 25. Do not freeze too early

Most work can happen while the team continues working:

- roadmap recovery
- data reconciliation
- Foundation integration on a separate branch
- importer development
- disposable DB validation
- documentation

Freeze only for the final reconciliation and identity/deployment transition.

---

## 26. Pre-freeze checklist

Before announcing freeze:

- Foundation integration locally verified
- importer locally verified
- production DB handoff approved
- all intended current work merged to `main`
- important local work pushed
- no unresolved main-targeting PR required for launch
- GitHub rename owner available
- Vercel owner available
- rollback point known
- deployment env values available to authorized owner

Non-main experimental branches/PRs may usually remain unless they affect cutover.

---

## 27. Freeze rules for the team

During freeze:

- no pushes
- no merges
- no new PR merges to `main`
- no local work intended for immediate main integration
- no repository rename/config changes by others
- no Vercel changes by others

The AI agent should fetch `origin --prune` immediately after freeze and treat that `origin/main` as the frozen source of truth.

---

## 28. Final reconciliation

On the integration branch:

1. fetch frozen `origin/main`
2. compare integration branch vs frozen main
3. merge/reconcile frozen main into integration
4. preserve latest product work + Foundation work
5. resolve conflicts semantically
6. rerun clean install/build/lint/design/product verification
7. smoke the Hub + prototypes
8. create final local checkpoint
9. move verified integration result into local `main`

Stop if conflicts are ambiguous.

---

## 29. Push before repository rename

Recommended rollback-friendly sequence:

1. push verified integrated `main` normally to the **old repository identity**
2. verify local/remote 0/0
3. confirm production placeholder branch unchanged
4. then rename GitHub repository

This preserves a clear pre-rename checkpoint.

No force push.

---

## 30. Repository rename

Recommended naming:

```text
<product>-design-hub
```

Rename the existing repository where practical rather than creating a disconnected repo.

After rename:

- preserve private visibility
- default branch remains `main`
- preserve branches
- preserve PRs/history
- preserve `production`
- update local `origin` explicitly to the new URL
- fetch and verify 0/0

Do not rely permanently on GitHub redirect behavior.

---

## 31. Vercel cutover

Use the existing product Vercel project where practical.

Desired model:

```text
Vercel project name: <product>-design-hub
Git repo: digicert-design/<product>-design-hub
Production branch: production
```

### Environment variables

Product Design Hub main/preview environment requires only the browser-safe shared backend values, currently:

```text
VITE_SUPABASE_URL
VITE_SUPABASE_PUBLISHABLE_KEY
```

Do not add:

- service-role key
- DB password
- DATABASE_URL
- migration credentials

### Production safety

The Vercel Production environment must continue to deploy the static unavailable/404 `production` branch.

The real Design Hub should remain behind the team's intended protected preview/internal access model.

Verify access protection after project/domain identity changes. Renaming a Vercel project/domain may require users to request access again depending on the team's current Vercel plan.

---

## 32. Live launch verification

Before ending freeze verify:

### Git

- new repository identity
- correct origin
- `main` synchronized 0/0
- production branch preserved
- all important branches preserved
- working tree clean

### Vercel

- project identity correct
- Git integration correct
- production branch = `production`
- new canonical URL works
- old useful alias retained temporarily if needed
- protection/access works

### Product Hub

- expected project count
- quarter counts
- cards/table
- search/filter
- Portfolio Health
- Project Drawer
- links/people
- UX Health
- Capacity state correct
- no cross-product data leakage

### Prototypes

Smoke representative existing product prototypes/routes.

Do not block launch on known unrelated warnings if the prototype still works and the warning predates migration.

---

## 33. Freeze release gate

Release the team only when hard gates pass.

Then tell the team:

- new repository URL
- new Design Hub URL
- pull latest `main`
- existing branches/history preserved
- normal workflow remains task/content → project → main
- never merge normal work into `production`
- new project implementation belongs under `src/projects/<project-slug>/**`
- report missing/wrong data rather than creating duplicates
- Design Hub is still beta; collect feedback for Foundation versions rather than expecting every issue to be patched immediately during migration

---

# PART G — AI DECISION AUTHORITY

## 34. Decisions the AI agent can make without asking

The AI agent may safely decide:

- use canonical Foundation as shared source
- keep missing optional metadata null
- preserve existing prototype routes/work when migration risk exists
- exclude generated placeholders from canonical facts
- keep current Jira status separate from historical status
- preserve source size independently from estimate
- use scoped RPCs instead of direct writes
- create review artifacts before import
- keep Capacity disabled by default
- exclude internal UX upskilling/ops unless owner explicitly wants them tracked
- stop on conflicting identity/product ownership
- retain active historical contributors as historical relationships
- use product-specific verifier instead of neutral Foundation verifier
- keep known unrelated prototype warnings out of migration scope

---

## 35. Decisions the AI agent must ask the Product UX lead

Ask when any of these materially affect import/cutover:

- product ownership is ambiguous
- two roadmap records may or may not be the same canonical project
- a Git implementation exists but has no roadmap/owner evidence
- project belongs to one product domain but another UX team owns the design work
- ambiguous person identity / duplicate people candidate
- whether Capacity should be enabled
- whether an unresolved future-quarter project should be imported
- whether a shared Foundation change is acceptable
- whether a route/history-breaking cleanup is acceptable
- whether a new repository is preferred over evolving current repo
- whether a blocker should delay launch or be held out of initial import

Keep the question list small. Do not ask humans to confirm facts already strongly supported by evidence.

---

## 36. Stop conditions

The AI agent must stop and report instead of continuing if:

- working tree is unexpectedly dirty before cutover
- `origin/main` changes during freeze
- unresolved semantic merge conflict exists
- clean install/build fails due to migration changes
- important prototype route breaks
- import counts differ from approved manifest
- duplicate project identity appears
- product isolation fails
- person identity is ambiguous
- production already contains unexpected product data
- importer is not safely restartable
- Vercel production risks exposing the internal Hub publicly
- GitHub rename risks losing active work
- Supabase migration privilege/scoping contract regresses

Partial completion is better than guessing.

---

# PART H — VERSIONING & FUTURE FOUNDATION UPGRADES

## 37. Every product must record Foundation compatibility

Each Product Design Hub should know:

- Foundation release/tag consumed
- minimum shared schema version
- protected product-owned paths
- product-specific compatibility exceptions

Do not silently diverge shared shell code.

---

## 38. Foundation upgrades must protect product work

When moving from Foundation V1 → V1.1 → V2:

Shared upgrades may change Foundation-owned areas but must not overwrite:

```text
src/projects/**
product config
product-only compatibility paths
product data/import artifacts
deployment identity/config
local secrets
```

Upgrade first on a branch, verify product prototypes, then merge to `main`.

Never push a Foundation upgrade directly over product work without a diff review.

---

## 39. Prove upgradeability early

After the first two Product Design Hubs are live, make one small shared Foundation change and propagate it to both products.

The test passes only if:

- both products receive the shared improvement
- neither product's `src/projects/**` work changes unexpectedly
- product data remains isolated
- both build/deploy successfully

This is the real proof that the Foundation is reusable.

---

# PART I — QUICK AI EXECUTION CHECKLIST

## 40. Fresh Design Hub

```text
1. Determine product identity
2. Collect Q1–Q4 roadmap/data sources
3. Audit any existing prototype repo/code
4. Start from current Foundation release
5. Configure product identity
6. Preserve/adopt prototype routes
7. Keep Capacity off unless requested
8. Build canonical import manifest
9. Generate source matrix + review queue
10. Generate product/people/import DB handoff package
11. Validate empty Hub
12. Validate importer against disposable current-schema DB
13. Central owner executes shared DB bootstrap/import
14. Verify counts/isolation
15. Create/rename product repo
16. Ensure main + production placeholder
17. Configure Vercel + browser-safe env vars
18. Live smoke
19. Release team
```

## 41. Existing Design Hub migration

```text
1. Read-only repository/deployment/data audit
2. Inventory all product-owned work
3. Recover roadmap/static data before changing it
4. Create canonical import manifest
5. Integrate Foundation on separate branch
6. Preserve routes/history/dependencies
7. Align shared tech stack
8. Validate empty Hub
9. Validate importer locally
10. Stage/verify shared product data through central owner
11. Announce short code freeze
12. Fetch frozen origin/main
13. Reconcile latest work
14. Re-run all gates
15. Push verified main to old repo identity
16. Rename repo to <product>-design-hub
17. Update origin
18. Update existing Vercel project identity/Git/env vars
19. Verify production placeholder + protected Hub
20. Live smoke + product isolation
21. End freeze
22. Collect beta feedback for future Foundation releases
```

---

## 42. Definition of Done

A Product Design Hub onboarding/migration is complete when:

- canonical Foundation contract is integrated
- product-owned work is preserved
- shared tech stack is compatible/aligned
- product data has approved provenance
- shared DB product scope is correct
- project/quarter/people/link counts are verified
- import is idempotent/restartable
- UX assessments are not fabricated
- Capacity state matches product decision
- `main` contains the real Hub
- `production` remains the unavailable/404 placeholder
- Git history/branches are preserved where expected
- Vercel is correctly connected/protected
- canonical Hub URL works
- existing prototypes work
- cross-product isolation is verified
- working tree and remote are synchronized
- team has clear resume instructions

---

## 43. Guiding principle

The goal is not to make every Product Design Hub identical by force.

The goal is:

> **One reusable Design Hub Foundation, one shared normalized backend, clear product-owned boundaries, preserved product history/work, and upgrades that can move safely across products without rewriting their prototypes.**

When speed and architectural purity conflict during migration, preserve working product history and data first, document the compatibility boundary, and clean it up through a deliberate later Foundation/product release.
