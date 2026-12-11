import type { DomainProjectQuarter } from '../../domain/project.ts'
import type { ProjectSize } from '../../domain/size.ts'

function compareQuarters(a: DomainProjectQuarter, b: DomainProjectQuarter): number {
  return a.year - b.year || a.quarter - b.quarter
}

export function sortQuartersDescending(quarters: DomainProjectQuarter[]): DomainProjectQuarter[] {
  return quarters.slice().sort((a, b) => compareQuarters(b, a))
}

/**
 * The single planning-context rule shared by the Card, Table, and Drawer:
 * - a specific quarter is selected on the Projects page → that quarter, if
 *   the project belongs to it (otherwise no planning context)
 * - "All quarters" is selected → the current DigiCert quarter if the
 *   project belongs to it, otherwise the project's latest quarter
 */
export function resolvePlanningQuarter(
  quarters: DomainProjectQuarter[],
  pageSelectedQuarter: string,
  allQuartersValue: string,
  currentQuarterLabel: string | undefined,
): DomainProjectQuarter | undefined {
  if (pageSelectedQuarter !== allQuartersValue) {
    return quarters.find((quarter) => quarter.label === pageSelectedQuarter)
  }
  const current = currentQuarterLabel && quarters.find((quarter) => quarter.label === currentQuarterLabel)
  return current || sortQuartersDescending(quarters)[0]
}

/**
 * Which quarter the drawer's Planning section should default its local
 * selector to — the same rule as resolvePlanningQuarter, with a defensive
 * fallback to the project's latest quarter when the page's selection
 * doesn't apply to this project at all (e.g. the drawer was opened some
 * other way).
 */
export function resolveInitialQuarterLabel(
  quarters: DomainProjectQuarter[],
  pageSelectedQuarter: string,
  allQuartersValue: string,
  currentQuarterLabel: string | undefined,
): string | undefined {
  const resolved = resolvePlanningQuarter(quarters, pageSelectedQuarter, allQuartersValue, currentQuarterLabel)
  return (resolved ?? sortQuartersDescending(quarters)[0])?.label
}

/**
 * True when project_quarters.source_size (raw, unvalidated roadmap text —
 * see docs/database.md) disagrees with the size derived from estimate_days.
 * Compares loosely so a source value like "L" that matches the derived
 * banding isn't flagged as a discrepancy, but messier free text (e.g.
 * "10, only golden-path prototype") is.
 */
export function sizesDisagree(sourceSize: string | null, derivedSize: ProjectSize | null): boolean {
  if (!sourceSize || !derivedSize) return false
  return sourceSize.trim().toUpperCase() !== derivedSize
}

const EMPTY = '—'

/**
 * Derived size only — for the Card and Table, which must not clutter the
 * normal view with the roadmap/derived discrepancy (see sizesDisagree).
 */
export function formatSize(derivedSize: ProjectSize | null): string {
  return derivedSize ?? EMPTY
}

/**
 * Derived size, with the historical roadmap size noted quietly alongside it
 * when the two disagree — for the Drawer's Planning section and Quarter
 * History, where that context is worth surfacing.
 */
export function formatSizeWithDiscrepancy(derivedSize: ProjectSize | null, sourceSize: string | null): string {
  const derived = formatSize(derivedSize)
  return sourceSize && (!derivedSize || sizesDisagree(sourceSize, derivedSize)) ? `${derived} · Roadmap: ${sourceSize}` : derived
}
