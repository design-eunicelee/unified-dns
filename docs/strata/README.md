# Strata guidance — local consumer copy

- **Canonical source:** `digicert-design/stratamd` (internal DigiCert repository).
- **This directory is a local consumer copy**, not the canonical source. Do not edit these
  files independently — refresh them from `stratamd` instead.
- **Source commit:** not recorded. A maintainer with access must record the exact
  `digicert-design/stratamd` commit when these files are next refreshed; do not invent one.
- **Copied/synced date:** 2026-10-27.

See `../../CLAUDE.md` ("Strata design guidance") for which file to read for which kind of task —
load only the ones relevant to what you're doing, not the whole corpus.

`../../tools/design-check/` is the companion checker from the same canonical source — see its
own `README.md` for usage.

## Refresh procedure

1. A maintainer with access checks out the intended `digicert-design/stratamd` commit and records
   its hash in this file.
2. Copy only the guidance files and checker exports needed by this repository, preserving their
   relative paths.
3. Review the diff as a vendor-content update; do not make local edits to the copied guidance.
4. Run `npm run design:check` and update this copied/synced date.
