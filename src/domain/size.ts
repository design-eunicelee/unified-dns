export type ProjectSize = 'XS' | 'S' | 'M' | 'L' | 'XL'

/**
 * Derives a project's size bucket from its estimate in days. Pure — no
 * database or UI dependency — so it can be tested in isolation. Implements
 * the rule documented in docs/architecture.md "Size (derived, not stored as
 * an independent value)" and docs/database.md "Derived values": size must
 * never become an independently stored/editable value, only ever computed
 * from estimateDays.
 *
 * Boundaries (inclusive on each bucket's upper end):
 *   null/undefined -> no size
 *   < 1            -> XS
 *   1–3            -> S
 *   4–9            -> M
 *   10–19          -> L
 *   20+            -> XL
 */
export function deriveProjectSize(estimateDays: number | null | undefined): ProjectSize | null {
  if (estimateDays == null) return null
  if (estimateDays < 1) return 'XS'
  if (estimateDays <= 3) return 'S'
  if (estimateDays <= 9) return 'M'
  if (estimateDays <= 19) return 'L'
  return 'XL'
}
