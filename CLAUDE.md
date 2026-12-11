# Design Hub Foundation guide

Design Hub Foundation is the reusable planning and UX-health shell that product-owned Design Hubs configure and extend. It deliberately starts empty.

Foundation owns the React shell, Portfolio Health, cards/table/filtering, multi-quarter planning, project drawer and editor, archive/restore, UX Ship Checker, UX Health, attention, prototype freshness, capacity/workload, leave, holiday calendars, generic shared-backend repository, and verification tooling.

Product repositories own their prototypes under `src/projects/<project-slug>/**`, their project imports, any product-only extensions, deployment configuration, and product assets. Upgrades must preserve those paths. Use `foundation.manifest.json` and `npm run verify:foundation` to protect that boundary.

**Normal product work** stays in `src/projects/<project-slug>/**`. AI coding agents building a product prototype should default to modifying only that workspace unless a shared Foundation change is explicitly required. **Shared Design Hub work** belongs in Foundation-owned paths: `src/app`, `src/components`, `src/domain`, `src/features`, `src/lib`, `src/pages`, and `src/styles`. Changes there must be intentional reusable improvements, not convenient homes for ordinary product implementation.

When changing the shell, use `docs/strata/DESIGN.md`; also use `COMPONENTS.md` for components, `COPY.md` for UI text, `ACCESSIBILITY.md` for accessibility, and `CODEREVIEW.md` before review. The shell may use dense internal-tool patterns; prototypes remain product-facing and should follow Strata/Dcone guidance.
