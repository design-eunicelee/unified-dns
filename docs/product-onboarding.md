# Product onboarding

1. Create or confirm the product row in the shared Supabase backend through the approved database process.
2. Create a product Design Hub from Foundation.
3. Set product slug, names, shell title, and feature flags in the product-owned root `design-hub.config.ts`.
4. Configure browser-safe shared Supabase environment values.
5. Put product-owned prototypes and implementation under `src/projects/<project-slug>/**`.
6. Migrate approved roadmap and project data through controlled product-scoped paths.
7. Configure a product-owned Vercel project and deployment settings.
8. Verify product isolation, empty/error states, and all enabled features.
9. Resume normal product-team development.

Foundation does not create product rows, seed projects, or configure deployments.

## Product Design Hub branch contract

Every Product Design Hub has `main`, `production`, project branches, and task/content branches.

- `main` is the real integration branch: it contains the Design Hub, product prototypes, and integrated PX work.
- A project branch is created from the latest `main` for a discrete product project.
- Task/content branches are created from their owning project branch and merge back to that project branch. Reviewed project branches merge into `main`.

```
main
  → project-a
      → task-a
      → task-b
      → content-update
```

The normal flow is task/content branch → project branch → `main`. There is no normal `main` → `production` promotion flow.

## Production placeholder and Vercel

`production` exists only as the Vercel Production-environment branch. It intentionally contains a minimal product-neutral unavailable/404 placeholder, not the actual Design Hub or product implementation. Its deployed page reads:

> 404 — Not Found
>
> This site is not publicly available.

The actual internal Design Hub and prototype work come from `main`, project branches, and their PR/preview deployments according to the product team's Vercel setup. This prevents the normal public Production environment from exposing internal work. Configure Vercel per product; Foundation does not change a product deployment.
