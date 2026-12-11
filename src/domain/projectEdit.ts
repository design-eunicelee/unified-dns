/**
 * Commands accepted by the atomic `save_project_edit` RPC.
 *
 * This is intentionally separate from DomainProject: the domain read model
 * describes persisted data, while this file describes the complete edit the
 * caller wants to apply. Derived size, deprecated roadmap status, and legacy
 * project-level planning fields are deliberately absent. `sourceSize` is raw
 * source evidence, carried unchanged rather than interpreted as derived size.
 */

export type ProjectStatus =
  | 'not_started'
  | 'discovery'
  | 'in_progress'
  | 'in_review'
  | 'stakeholder_changes'
  | 'in_dev_locked'
  | 'dev_changes'
  | 'qa_review'
  | 'released'
  | 'parked'

export type ProjectType =
  | 'feature'
  | 'enhancement'
  | 'discovery'
  | 'research'
  | 'migration'
  | 'ux_refinement'
  | 'platform_system'
  | 'other'

export type PrimaryArtifactType = 'figma' | 'coded_prototype' | 'research' | 'mixed' | 'none'
export type ProjectPriority = 'P0' | 'P1' | 'P2' | 'P3'
export type ProjectPersonRole = 'designer' | 'pm' | 'content' | 'dev_lead' | 'contributor'
export type ProjectLinkType =
  | 'prototype'
  | 'github'
  | 'figma'
  | 'research'
  | 'prd'
  | 'ux_jira'
  | 'pm_jira'
  | 'jira'
  | 'documentation'
  | 'concept'
  | 'other'
export type ProjectAttentionType =
  | 'needs_decision'
  | 'needs_pm'
  | 'needs_engineering'
  | 'needs_ux'
  | 'needs_content'
  | 'needs_leadership'

export interface ProjectQuarterEditInput {
  /** `quarters.id`, never the ambiguous project_quarters membership ID. */
  quarterId: string
  priority: ProjectPriority | null
  estimateDays: number | null
  /** Optional raw planning size text; omission preserves it for older callers. */
  sourceSize?: string | null
  sortOrder: number | null
  notes: string | null
}

export interface ProjectPersonAssignmentInput {
  personId: string
  role: ProjectPersonRole
}

export interface ProjectLinkEditInput {
  /** Present only for a link that already belongs to this project. */
  id?: string
  type: ProjectLinkType
  label: string
  url: string
  sortOrder: number
}

export type ProjectAttentionCommand =
  | { action: 'add'; type: ProjectAttentionType; note: string | null }
  | { action: 'update'; attentionId: string; type: ProjectAttentionType; note: string | null }
  | { action: 'resolve'; attentionId: string }
  | { action: 'reopen'; attentionId: string }

export interface ProjectEditPayload {
  name: string
  summary: string | null
  goal: string | null
  status: ProjectStatus
  isBlocked: boolean
  blockerNote: string | null
  uxRequired: boolean
  projectType: ProjectType | null
  primaryArtifactType: PrimaryArtifactType | null
  milestone: string | null
  notes: string | null
  prototypeUpdatedAt: string | null
  archived: boolean
  quarters: ProjectQuarterEditInput[]
  people: ProjectPersonAssignmentInput[]
  links: ProjectLinkEditInput[]
  attention: ProjectAttentionCommand[]
}

/** Complete create command accepted by the atomic `create_project` RPC. */
export interface ProjectCreatePayload extends Omit<ProjectEditPayload, 'archived' | 'attention'> {
  attention: Array<{ type: ProjectAttentionType; note: string | null }>
}

export interface ProjectEditSaveResult {
  projectId: string
  updatedAt: string
}

export interface ProjectCreateResult {
  projectId: string
  projectKey: string
}

export interface ProjectEditReadModel {
  project: import('./project.ts').DomainProject
  /** Includes resolved items for edit commands; the normal board does not display this list. */
  attentionHistory: import('./project.ts').DomainProjectAttentionHistoryItem[]
}

export class ProjectEditStaleError extends Error {
  constructor() {
    super('This project changed after you opened it. Reload before saving again.')
    this.name = 'ProjectEditStaleError'
  }
}
