import type { DomainProjectAttentionHistoryItem } from '../../domain/project.ts'
import type {
  PrimaryArtifactType,
  ProjectAttentionCommand,
  ProjectCreatePayload,
  ProjectAttentionType,
  ProjectEditPayload,
  ProjectEditReadModel,
  ProjectLinkType,
  ProjectPersonRole,
  ProjectPriority,
  ProjectStatus,
  ProjectType,
} from '../../domain/projectEdit.ts'
import type { ProjectQuarterAllocation } from '../../domain/capacity.ts'

export interface ProjectQuarterFormRow {
  key: string
  quarterId: string
  label: string
  priority: ProjectPriority | ''
  estimateDays: string
  /** Raw imported planning evidence; intentionally not an Add/Edit UI control. */
  sourceSize: string | null
  sortOrder: string
  notes: string
  isExisting: boolean
  allocations: Array<{ personId: string; allocatedDays: string }>
}

export interface ProjectLinkFormRow {
  key: string
  id?: string
  type: ProjectLinkType
  label: string
  url: string
}

export interface ProjectAttentionFormRow {
  key: string
  id?: string
  type: ProjectAttentionType
  note: string
  resolved: boolean
  originallyResolved: boolean
  createdAt?: string
}

export type ProjectPeopleForm = Record<ProjectPersonRole, string[]>

export interface ProjectEditFormModel {
  name: string
  summary: string
  goal: string
  status: ProjectStatus
  isBlocked: boolean
  blockerNote: string
  uxRequired: boolean
  projectType: ProjectType | ''
  primaryArtifactType: PrimaryArtifactType | ''
  milestone: string
  notes: string
  prototypeUpdatedAt: string
  archived: boolean
  quarters: ProjectQuarterFormRow[]
  people: ProjectPeopleForm
  links: ProjectLinkFormRow[]
  attention: ProjectAttentionFormRow[]
}

export interface ProjectEditValidationErrors {
  name?: string
  blockerNote?: string
  quarters?: string
  quarterRows: Record<string, string>
  linkRows: Record<string, string>
  prototypeUpdatedAt?: string
}

const emptyToNull = (value: string): string | null => value.trim() || null

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

/** A hub-local artifact path or an external HTTP(S) URL. */
export function isSupportedProjectLinkUrl(value: string): boolean {
  const url = value.trim()
  if (/^\/[^/\s][^\s]*$/.test(url)) return true
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

function attentionRow(item: DomainProjectAttentionHistoryItem): ProjectAttentionFormRow {
  return {
    key: item.id,
    id: item.id,
    type: item.type as ProjectAttentionType,
    note: item.note ?? '',
    resolved: item.resolvedAt !== null,
    originallyResolved: item.resolvedAt !== null,
    createdAt: item.createdAt,
  }
}

export function createProjectEditForm(read: ProjectEditReadModel, allocations: ProjectQuarterAllocation[] = []): ProjectEditFormModel {
  const project = read.project
  return {
    name: project.name,
    summary: project.summary ?? '',
    goal: project.goal ?? '',
    status: project.status as ProjectStatus,
    isBlocked: project.isBlocked,
    blockerNote: project.blockerNote ?? '',
    uxRequired: project.uxRequired,
    projectType: (project.projectType ?? '') as ProjectType | '',
    primaryArtifactType: (project.primaryArtifactType ?? '') as PrimaryArtifactType | '',
    milestone: project.milestone ?? '',
    notes: project.notes ?? '',
    prototypeUpdatedAt: project.prototypeUpdatedAt ?? '',
    archived: project.archived,
    quarters: project.quarters.map((quarter) => ({
      key: quarter.membershipId,
      quarterId: quarter.quarterId,
      label: quarter.label,
      priority: (quarter.priority ?? '') as ProjectPriority | '',
      estimateDays: quarter.estimateDays?.toString() ?? '',
      sourceSize: quarter.sourceSize,
      sortOrder: quarter.sortOrder?.toString() ?? '',
      notes: quarter.notes ?? '',
      isExisting: true,
      allocations: allocations.filter((allocation) => allocation.projectQuarterId === quarter.membershipId).map((allocation) => ({ personId: allocation.personId, allocatedDays: allocation.allocatedDays.toString() })),
    })),
    people: {
      designer: project.designers.map(({ id }) => id),
      pm: project.productManagers.map(({ id }) => id),
      content: project.content.map(({ id }) => id),
      dev_lead: project.devLeads.map(({ id }) => id),
      contributor: project.contributors.map(({ id }) => id),
    },
    links: project.links
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((link) => ({
        key: link.id,
        id: link.id,
        type: link.type as ProjectLinkType,
        label: link.label,
        url: link.url,
      })),
    attention: read.attentionHistory.map(attentionRow),
  }
}

export function createProjectCreateForm(quarter: { id: string; label: string }): ProjectEditFormModel {
  return {
    name: '', summary: '', goal: '', status: 'not_started', isBlocked: false,
    blockerNote: '', uxRequired: true, projectType: '', primaryArtifactType: '',
    milestone: '', notes: '', prototypeUpdatedAt: '', archived: false,
    quarters: [{ key: `quarter-${quarter.id}`, quarterId: quarter.id, label: quarter.label, priority: '', estimateDays: '', sourceSize: null, sortOrder: '', notes: '', isExisting: false, allocations: [] }],
    people: { designer: [], pm: [], content: [], dev_lead: [], contributor: [] },
    links: [], attention: [],
  }
}

/** Stable dirty-state representation: changing a value back returns the form to clean. */
export function serializeProjectEditForm(form: ProjectEditFormModel): string {
  return JSON.stringify(form)
}

export function validateProjectEditForm(
  form: ProjectEditFormModel,
  blockerNoteRequired: boolean,
): ProjectEditValidationErrors {
  const errors: ProjectEditValidationErrors = { quarterRows: {}, linkRows: {} }
  if (!form.name.trim()) errors.name = 'Enter project name.'
  if (blockerNoteRequired && form.isBlocked && !form.blockerNote.trim()) {
    errors.blockerNote = 'Add a blocker note when marking this project blocked.'
  }
  if (form.quarters.length === 0) errors.quarters = 'Keep at least one quarter.'
  if (form.prototypeUpdatedAt && !isCalendarDate(form.prototypeUpdatedAt)) {
    errors.prototypeUpdatedAt = 'Enter a valid date.'
  }

  for (const quarter of form.quarters) {
    const estimate = quarter.estimateDays.trim()
    const order = quarter.sortOrder.trim()
    if (estimate && (!/^\d+(\.\d)?$/.test(estimate) || Number(estimate) > 9999.9)) {
      errors.quarterRows[quarter.key] = 'Estimate must be a non-negative number with at most one decimal.'
    } else if (order && !/^\d+$/.test(order)) {
      errors.quarterRows[quarter.key] = 'Planning order must be a non-negative whole number.'
    }
    const allocated = quarter.allocations.reduce((total, allocation) => total + (Number(allocation.allocatedDays) || 0), 0)
    if (quarter.allocations.some((allocation) => allocation.allocatedDays.trim() && (!/^\d+(\.\d)?$/.test(allocation.allocatedDays) || !form.people.designer.includes(allocation.personId)))) {
      errors.quarterRows[quarter.key] = 'Allocations must use currently assigned designers and be non-negative one-decimal days.'
    } else if (estimate && allocated > Number(estimate)) {
      errors.quarterRows[quarter.key] = 'Designer allocations cannot exceed this quarter estimate.'
    }
  }

  for (const link of form.links) {
    const validUrl = isSupportedProjectLinkUrl(link.url)
    if (!link.label.trim() || !validUrl) {
      errors.linkRows[link.key] = !link.label.trim()
        ? 'Enter a link label.'
        : 'Enter a root-relative prototype path, or an absolute http or https URL.'
    }
  }
  return errors
}

export function hasProjectEditValidationErrors(errors: ProjectEditValidationErrors): boolean {
  return Boolean(
    errors.name
      || errors.blockerNote
      || errors.quarters
      || errors.prototypeUpdatedAt
      || Object.keys(errors.quarterRows).length
      || Object.keys(errors.linkRows).length,
  )
}

function buildAttentionCommands(form: ProjectEditFormModel): ProjectAttentionCommand[] {
  const commands: ProjectAttentionCommand[] = []
  for (const item of form.attention) {
    if (!item.id) {
      if (!item.resolved) commands.push({ action: 'add', type: item.type, note: emptyToNull(item.note) })
      continue
    }
    if (item.originallyResolved && !item.resolved) {
      commands.push({ action: 'reopen', attentionId: item.id })
    } else if (!item.originallyResolved && item.resolved) {
      commands.push({ action: 'resolve', attentionId: item.id })
    } else if (!item.resolved) {
      commands.push({ action: 'update', attentionId: item.id, type: item.type, note: emptyToNull(item.note) })
    }
  }
  return commands
}

export function buildProjectEditPayload(form: ProjectEditFormModel): ProjectEditPayload {
  return {
    name: form.name.trim(),
    summary: emptyToNull(form.summary),
    goal: emptyToNull(form.goal),
    status: form.status,
    isBlocked: form.isBlocked,
    blockerNote: form.isBlocked ? emptyToNull(form.blockerNote) : null,
    uxRequired: form.uxRequired,
    projectType: form.projectType || null,
    primaryArtifactType: form.primaryArtifactType || null,
    milestone: emptyToNull(form.milestone),
    notes: emptyToNull(form.notes),
    prototypeUpdatedAt: emptyToNull(form.prototypeUpdatedAt),
    archived: form.archived,
    quarters: form.quarters.map((quarter) => ({
      quarterId: quarter.quarterId,
      priority: quarter.priority || null,
      estimateDays: quarter.estimateDays.trim() ? Number(quarter.estimateDays) : null,
      sourceSize: quarter.sourceSize,
      sortOrder: quarter.sortOrder.trim() ? Number(quarter.sortOrder) : null,
      notes: emptyToNull(quarter.notes),
    })),
    people: (Object.entries(form.people) as Array<[ProjectPersonRole, string[]]>).flatMap(
      ([role, personIds]) => personIds.map((personId) => ({ personId, role })),
    ),
    links: form.links.map((link, sortOrder) => ({
      ...(link.id ? { id: link.id } : {}),
      type: link.type,
      label: link.label.trim(),
      url: link.url.trim(),
      sortOrder,
    })),
    attention: buildAttentionCommands(form),
  }
}

export function buildProjectAllocationPayload(form: ProjectEditFormModel): Array<{ projectQuarterId: string; personId: string; allocatedDays: number }> {
  return form.quarters.filter((quarter) => quarter.isExisting).flatMap((quarter) => quarter.allocations.filter((allocation) => allocation.allocatedDays.trim()).map((allocation) => ({ projectQuarterId: quarter.key, personId: allocation.personId, allocatedDays: Number(allocation.allocatedDays) })))
}

export function buildProjectCreatePayload(form: ProjectEditFormModel): ProjectCreatePayload {
  const payload = buildProjectEditPayload(form)
  return {
    ...payload,
    attention: form.attention
      .filter((item) => !item.resolved)
      .map((item) => ({ type: item.type, note: emptyToNull(item.note) })),
  }
}

export function hasMeaningfulQuarterPlanning(row: ProjectQuarterFormRow): boolean {
  return Boolean(row.priority || row.estimateDays.trim() || row.sourceSize || row.sortOrder.trim() || row.notes.trim() || row.allocations.length)
}
