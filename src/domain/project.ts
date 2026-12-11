import type { ProjectSize } from './size.ts'

/**
 * The future-facing, database-backed Design Hub project model.
 *
 * This is deliberately a THIRD, distinct shape from:
 *   - src/types/project.ts's `Project` — the legacy UI type, with old
 *     assumptions (static ShipCheck structure, old status values, implicit
 *     single-quarter board context) that this model does not inherit.
 *   - src/lib/supabase/types.ts's `Db*` types — raw Postgres row shapes
 *     (snake_case, foreign-key IDs, join-table rows), which stay inside the
 *     repository layer and are never exposed outside it.
 *
 * Nothing here is Supabase-specific; mapping from raw DB rows into this
 * shape happens entirely in src/lib/supabase/repository.ts, per
 * docs/architecture.md / docs/database.md ("keep Supabase-specific
 * query/row-shape handling inside the data/repository layer").
 */

export interface DomainPerson {
  id: string
  name: string
}

export interface DomainProjectLink {
  id: string
  /** project_links.type, including the generic 'jira' option. */
  type: string
  label: string
  url: string
  sortOrder: number
}

export interface DomainAttentionItem {
  id: string
  /** project_attention.type (needs_decision, needs_pm, etc.) */
  type: string
  note: string | null
  createdAt: string
}

/** Quarter membership and its planning metadata. Status belongs to the project. */
export interface DomainProjectQuarter {
  /** `quarters.id`, used to identify an existing global quarter. */
  quarterId: string
  /** `project_quarters.id`, retained for read identity; edits use quarterId. */
  membershipId: string
  label: string
  year: number
  quarter: number
  startDate: string
  endDate: string
  priority: string | null
  estimateDays: number | null
  /** Derived from this quarter's estimateDays via deriveProjectSize() — never stored. */
  size: ProjectSize | null
  /** Historical/raw quarter planning text; it is independent from estimateDays. */
  sourceSize: string | null
  notes: string | null
  sortOrder: number | null
}

/** Edit-only attention history. Normal board/drawer reads intentionally omit resolved items. */
export interface DomainProjectAttentionHistoryItem extends DomainAttentionItem {
  resolvedAt: string | null
}

export type UxRiskLevel = 'critical' | 'high' | 'medium' | 'low' | 'none'
export type UxRiskAccepted = 'yes' | 'no' | 'unknown'

export interface DomainUxAssessment {
  id: string
  score: number | null
  riskLevel: UxRiskLevel
  summary: string | null
  /** Raw JSONB passthrough — shape has varied historically (string or string[]). */
  reasons: unknown
  /** Raw JSONB passthrough (legacy migration markers, checker answers, etc.) */
  answers: unknown
  riskAccepted: UxRiskAccepted | null
  acceptedByName: string | null
  acceptedAt: string | null
  assessedAt: string
  checkerVersion: string
}

export interface DomainProject {
  // Identity/context
  id: string
  projectKey: string
  product: { slug: string; name: string }
  name: string
  /** Nullable — a historical/early-stage project may have no summary documented yet. */
  summary: string | null
  /** Nullable — same rule as summary. */
  goal: string | null
  notes: string | null

  // Planning
  quarters: DomainProjectQuarter[]
  milestone: string | null
  /**
   * Project-level priority/estimateDays/sortOrder are compatibility/
   * deprecation candidates (see docs/database.md "Quarter planning metadata
   * (005)") — quarter-specific planning now lives on each entry in
   * `quarters` instead. Kept here only so nothing that already reads them
   * breaks.
   */
  priority: string | null
  estimateDays: number | null
  sortOrder: number
  /** Derived from estimateDays via deriveProjectSize() — never stored in the database. */
  size: ProjectSize | null
  designEffort: string | null
  status: string
  isBlocked: boolean
  blockerNote: string | null
  uxRequired: boolean
  projectType: string | null
  primaryArtifactType: string | null
  doneDate: string | null
  archived: boolean

  // People
  designers: DomainPerson[]
  content: DomainPerson[]
  productManagers: DomainPerson[]
  devLeads: DomainPerson[]
  contributors: DomainPerson[]

  // Artifacts
  links: DomainProjectLink[]

  // Attention
  unresolvedAttention: DomainAttentionItem[]

  // UX health
  /**
   * The most recent assessment, or null. `null` means "Not assessed" — a
   * distinct, absence-derived state from a `riskLevel: 'none'` assessment
   * (which means "assessed, and rated no risk"). Never conflate the two:
   * see docs/architecture.md §7 / docs/database.md ("not_assessed is NOT a
   * risk_level value").
   */
  latestAssessment: DomainUxAssessment | null
  /** Full append-only assessment history; latestAssessment remains the primary board value. */
  assessments: DomainUxAssessment[]

  // System
  createdAt: string
  /** Last known meaningful update to the project's prototype or design artifact (YYYY-MM-DD). */
  prototypeUpdatedAt: string | null
  /** System record-modification timestamp used by optimistic concurrency and audit. */
  updatedAt: string
}

/**
 * Pure selection of "the most recent assessment" from an already-fetched
 * list, mirroring repository.ts's resolveCurrentQuarter pattern: no
 * Supabase/network dependency, so it's trivially testable on its own.
 * Returns null for an empty list — this is how "Not assessed" is derived
 * from the fetched assessments; it is never a stored/defaulted value.
 */
export function pickLatestAssessment(
  assessments: DomainUxAssessment[],
): DomainUxAssessment | null {
  if (assessments.length === 0) return null
  return assessments.reduce((latest, candidate) =>
    candidate.assessedAt > latest.assessedAt ? candidate : latest,
  )
}
