/**
 * Minimal DB/storage row types for the tables this task's repository layer
 * reads. Deliberately kept separate from src/types/project.ts (the existing
 * UI `Project` type) — the UI project model will be migrated to the database
 * later, and these types must not be conflated with it in the meantime.
 *
 * Shapes match the shared schema compatibility baseline declared in
 * docs/database.md. They are intentionally handwritten rather than a
 * generated snapshot of a product database.
 */

export interface DbProduct {
  id: string
  slug: string
  name: string
  short_name: string
  description: string | null
  github_repo_url: string | null
  design_hub_url: string | null
  active: boolean
  created_at: string
  updated_at: string
}

export interface DbQuarter {
  id: string
  year: number
  quarter: number
  /** Generated column, e.g. "2026-Q3". Follows DigiCert's planning calendar — see docs/architecture.md. */
  label: string
  /** ISO date string ("YYYY-MM-DD"). */
  start_date: string
  /** ISO date string ("YYYY-MM-DD"). */
  end_date: string
  created_at: string
}

export interface DbProjectPerson {
  id: string
  name: string
}

/** A selectable person record for a future editor; no creation/editing surface is implied. */
export interface DbPerson extends DbProjectPerson {
  email: string | null
  active: boolean
}

export interface DbProjectLink {
  id: string
  type: string
  label: string
  url: string
  sort_order: number
}

/**
 * One project_quarters row with its related `quarters` row embedded — the
 * quarter's own identity (label/year/quarter/dates) plus the quarter-specific
 * planning metadata added in 005_quarter_planning_metadata.sql.
 */
export interface DbProjectQuarter {
  /** `project_quarters.id`, distinct from `quarter.id` below. */
  membership_id: string
  quarter: {
    id: string
    label: string
    year: number
    quarter: number
    start_date: string
    end_date: string
  }
  priority: string | null
  estimate_days: number | null
  /** Optional historical/raw planning text; never a derived estimate. */
  source_size: string | null
  notes: string | null
  sort_order: number | null
}

export interface DbProjectAttention {
  id: string
  type: string
  note: string | null
  created_at: string
  resolved_at: string | null
}

export interface DbUxAssessment {
  id: string
  score: number | null
  risk_level: string
  summary: string | null
  reasons: unknown
  answers: unknown
  risk_accepted: string | null
  accepted_by_name: string | null
  accepted_at: string | null
  assessed_at: string
  checker_version: string
}

/**
 * Shape of one `projects` row as returned by the nested Supabase select used
 * by getProjects()/getProjectByKey() in repository.ts — a single request
 * that embeds every relation needed to construct a DomainProject (see
 * src/domain/project.ts), rather than issuing separate queries per relation.
 */
export interface DbProjectWithRelations {
  id: string
  project_key: string
  product: { slug: string; name: string }
  name: string
  summary: string | null
  goal: string | null
  notes: string | null
  milestone: string | null
  priority: string | null
  estimate_days: number | null
  design_effort: string | null
  status: string
  is_blocked: boolean
  blocker_note: string | null
  ux_required: boolean
  project_type: string | null
  primary_artifact_type: string | null
  done_date: string | null
  archived: boolean
  sort_order: number
  created_at: string
  last_activity_at: string | null
  updated_at: string
  project_quarters: DbProjectQuarter[]
  project_people: { role: string; person: DbProjectPerson }[]
  project_links: DbProjectLink[]
  project_attention: DbProjectAttention[]
  ux_assessments: DbUxAssessment[]
}
