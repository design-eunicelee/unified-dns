import type { DomainPerson, DomainProject, DomainProjectLink, DomainUxAssessment, UxRiskLevel } from '../../domain/project.ts'
import { deriveProjectSize } from '../../domain/size.ts'

/**
 * UI-only view model for the card/table/toolbar. Deliberately a third shape
 * from both the legacy `Project` type (src/types/project.ts) and the raw
 * `DomainProject` — this is where all Supabase/domain -> display mapping is
 * centralized, so ProjectCard/ProjectTable/StatusBadge/LinkList/Person stay
 * simple presentational components. See docs/architecture.md and the
 * migration chat report for the full legacy -> domain field mapping.
 */
export interface BoardProject {
  id: string
  projectKey: string
  name: string
  summary: string
  goal: string
  status: string
  statusLabel: string
  statusStyle: { foreground: string; background: string; locked?: boolean }
  isBlocked: boolean
  blockerNote: string | null
  uxRequired: boolean
  people: {
    designer: { role: string; name: string }
    content: { role: string; name: string }
    pm: { role: string; name: string }
    devLead: { role: string; name: string }
  }
  /** Raw per-role person arrays, for stable (non-string-parsed) filter matching. */
  rawPeople: {
    designers: DomainPerson[]
    content: DomainPerson[]
    productManagers: DomainPerson[]
    devLeads: DomainPerson[]
  }
  links: Array<{ label: string; url: string; type: string }>
  quarters: string[]
  size: ReturnType<typeof deriveProjectSize>
  latestAssessment: DomainUxAssessment | null
  /** Full domain record, for the details drawer — the card/table/toolbar views above stay on the flattened fields. */
  raw: DomainProject
}

// Display labels for project_attention.type — no such map exists in the
// domain layer (see docs/database.md §8); this is UI-only presentation.
export const attentionTypeLabels: Record<string, string> = {
  needs_decision: 'Needs decision',
  needs_pm: 'Needs PM',
  needs_engineering: 'Needs engineering',
  needs_ux: 'Needs UX',
  needs_content: 'Needs content',
  needs_leadership: 'Needs leadership',
}

export function attentionTypeLabel(type: string): string {
  return attentionTypeLabels[type] ?? type
}

export const domainStatusOrder = [
  'qa_review',
  'in_dev_locked',
  'dev_changes',
  'stakeholder_changes',
  'in_review',
  'in_progress',
  'discovery',
  'not_started',
  'released',
  'parked',
]

export const domainStatusLabels: Record<string, string> = {
  not_started: 'Not started',
  discovery: 'In discovery',
  in_progress: 'In progress',
  in_review: 'In review',
  stakeholder_changes: 'Stakeholder changes',
  in_dev_locked: 'In dev — locked',
  dev_changes: 'Dev changes',
  qa_review: 'QA review',
  released: 'Released',
  parked: 'Parked',
}

// Shared palette for database-backed domain status values.
export const domainStatusStyles: Record<string, { foreground: string; background: string; locked?: boolean }> = {
  not_started: { foreground: '#64707d', background: '#eceff3' },
  in_progress: { foreground: '#2764c6', background: '#e9f1fd' },
  discovery: { foreground: '#2b7a9e', background: '#e4f2f8' },
  in_review: { foreground: '#6b3fa0', background: '#f2ecfb' },
  stakeholder_changes: { foreground: '#b0721a', background: '#fdf3e3' },
  in_dev_locked: { foreground: '#2764c6', background: '#e9f1fd', locked: true },
  dev_changes: { foreground: '#1b7a6b', background: '#e3f5f1' },
  qa_review: { foreground: '#4a54c4', background: '#eceefb' },
  released: { foreground: '#1f8a4c', background: '#e6f5ec' },
  parked: { foreground: '#7a828d', background: 'transparent' },
}

export const blockedStyle = { foreground: '#c0392b', background: '#fdecec' }
export const noUxRequiredStyle = { foreground: '#64707d', background: '#eceff3' }

// Shared palette keyed directly by the stored risk-level enum.
export const riskLevelStyles: Record<UxRiskLevel, { label: string; helper: string; color: string; colorName: string }> = {
  none: { label: 'No Risk', helper: 'Ready to ship', color: '#1f9d57', colorName: 'GREEN' },
  low: { label: 'Low Risk', helper: 'Minor concerns', color: '#2b7a9e', colorName: 'BLUE' },
  medium: { label: 'Medium Risk', helper: 'Watch closely', color: '#d99a1c', colorName: 'YELLOW' },
  high: { label: 'High Risk', helper: 'Hold for fixes', color: '#e6742b', colorName: 'ORANGE' },
  critical: { label: 'Critical Risk', helper: 'Do not proceed', color: '#d64545', colorName: 'RED' },
}

export const uxRatingFilterOrder: Array<UxRiskLevel | 'not_assessed'> = [
  'critical',
  'high',
  'medium',
  'low',
  'none',
  'not_assessed',
]

export function joinPeople(people: DomainPerson[]): string {
  return people.map((person) => person.name).join(', ')
}

function mapLink(link: DomainProjectLink): { label: string; url: string; type: string } {
  return { label: link.label, url: link.url, type: link.type }
}

export function toBoardProject(project: DomainProject): BoardProject {
  const style = domainStatusStyles[project.status] ?? { foreground: '#64707d', background: '#eceff3' }

  return {
    id: project.id,
    projectKey: project.projectKey,
    name: project.name,
    // summary/goal are nullable in the database (see docs/database.md); the
    // board view-model coerces a missing value to '' for display only — this
    // is a presentational fallback, not invented content, and the domain
    // model/database keep the real null.
    summary: project.summary ?? '',
    goal: project.goal ?? '',
    status: project.status,
    statusLabel: domainStatusLabels[project.status] ?? project.status,
    statusStyle: style,
    isBlocked: project.isBlocked,
    blockerNote: project.blockerNote,
    uxRequired: project.uxRequired,
    people: {
      designer: { role: 'Designer', name: joinPeople(project.designers) },
      content: { role: 'Content', name: joinPeople(project.content) },
      pm: { role: 'PM', name: joinPeople(project.productManagers) },
      devLead: { role: 'Dev Lead', name: joinPeople(project.devLeads) },
    },
    rawPeople: {
      designers: project.designers,
      content: project.content,
      productManagers: project.productManagers,
      devLeads: project.devLeads,
    },
    links: project.links
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(mapLink),
    quarters: project.quarters.map((quarter) => quarter.label),
    size: deriveProjectSize(project.estimateDays),
    latestAssessment: project.latestAssessment,
    raw: project,
  }
}

export const NOT_ASSIGNED = 'Not Assigned'

export function getUniqueNames(peopleLists: DomainPerson[][]): string[] {
  return [...new Set(peopleLists.flatMap((people) => people.map((person) => person.name)))].sort(
    (first, second) => first.localeCompare(second),
  )
}

export function matchesNameFilter(people: DomainPerson[], selectedNames: string[]): boolean {
  if (selectedNames.length === 0) return true
  return selectedNames.some((selectedName) =>
    selectedName === NOT_ASSIGNED ? people.length === 0 : people.some((person) => person.name === selectedName),
  )
}

export function uxRatingBucket(project: BoardProject): UxRiskLevel | 'not_assessed' {
  return project.latestAssessment ? project.latestAssessment.riskLevel : 'not_assessed'
}

export function uxRatingLabel(bucket: UxRiskLevel | 'not_assessed'): string {
  return bucket === 'not_assessed' ? 'Not assessed' : riskLevelStyles[bucket].label
}
