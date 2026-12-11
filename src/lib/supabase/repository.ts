import type { SupabaseClient } from '@supabase/supabase-js'
import { getSupabaseClient } from './client.ts'
import type { DbPerson, DbProduct, DbProjectWithRelations, DbQuarter, DbUxAssessment } from './types.ts'
import { pickLatestAssessment } from '../../domain/project.ts'
import type { DomainProject, DomainUxAssessment, UxRiskAccepted, UxRiskLevel } from '../../domain/project.ts'
import type { CapacityContext, CapacityTeamMember, PersonLeave, ProjectQuarterAllocation, PublicHoliday } from '../../domain/capacity.ts'
import { deriveProjectSize } from '../../domain/size.ts'
import type { ShipCheckAnswers } from '../../features/uxShipCheck/checker.ts'
import {
  ProjectEditStaleError,
  type ProjectCreatePayload,
  type ProjectCreateResult,
  type ProjectEditPayload,
  type ProjectEditReadModel,
  type ProjectEditSaveResult,
} from '../../domain/projectEdit.ts'

/**
 * Data-access boundary for Supabase. Nothing outside this file (no React
 * component) should call `supabase.from(...)` directly — see
 * docs/architecture.md / docs/database.md. Each function accepts an
 * optional `client` so callers outside the browser (e.g. the dev-only
 * scripts/verify-supabase.ts) can inject their own client without
 * duplicating any query logic.
 */

export async function getProductBySlug(
  slug: string,
  client: SupabaseClient = getSupabaseClient(),
): Promise<DbProduct | null> {
  const { data, error } = await client.from('products').select('*').eq('slug', slug).maybeSingle()
  if (error) throw error
  return data
}

export async function getQuarters(
  client: SupabaseClient = getSupabaseClient(),
): Promise<DbQuarter[]> {
  const { data, error } = await client
    .from('quarters')
    .select('*')
    .order('year', { ascending: true })
    .order('quarter', { ascending: true })
  if (error) throw error
  return data ?? []
}

/**
 * Reference data for a future editor. The write RPC accepts existing IDs only;
 * this function neither creates nor modifies people.
 */
export async function getPeople(
  client: SupabaseClient = getSupabaseClient(),
): Promise<DbPerson[]> {
  const { data, error } = await client
    .from('people')
    .select('id, name, email, active')
    .order('name', { ascending: true })
  if (error) throw error
  return (data ?? []) as DbPerson[]
}

/** Capacity data is loaded only for the selected quarter; it is not aggregated for All quarters. */
export async function getCapacityContext(productSlug: string, quarter: { id: string; label: string; startDate: string; endDate: string }, client: SupabaseClient = getSupabaseClient()): Promise<CapacityContext> {
  const [{ data: members, error: membersError }, { data: leaves, error: leavesError }, { data: holidays, error: holidaysError }, { data: allocations, error: allocationsError }] = await Promise.all([
    client.from('quarter_team_members').select('id, person_id, capacity_percent, available_from, available_until, active, notes, person:people!inner(name), product:products!inner(slug)').eq('quarter_id', quarter.id).eq('product.slug', productSlug),
    client.from('person_leave').select('id, person_id, start_date, end_date, note').lte('start_date', quarter.endDate).gte('end_date', quarter.startDate),
    client.from('holiday_calendar_days').select('id, holiday_date, name, active, calendar:holiday_calendars!inner(product_capacity_settings!inner(product:products!inner(slug)))').gte('holiday_date', quarter.startDate).lte('holiday_date', quarter.endDate).eq('calendar.product_capacity_settings.product.slug', productSlug),
    client.from('project_quarter_allocations').select('id, project_quarter_id, person_id, allocated_days, membership:project_quarters!inner(project:projects!inner(product:products!inner(slug)))').eq('membership.project.product.slug', productSlug),
  ])
  if (membersError || leavesError || holidaysError || allocationsError) throw membersError ?? leavesError ?? holidaysError ?? allocationsError
  return {
    quarter,
    teamMembers: (members ?? []).map((member: { id: string; person_id: string; capacity_percent: number; available_from: string | null; available_until: string | null; active: boolean; notes: string | null; person: { name: string }[] | { name: string } | null }): CapacityTeamMember => {
      const person = Array.isArray(member.person) ? member.person[0] : member.person
      return { id: member.id, personId: member.person_id, name: person?.name ?? 'Unknown person', capacityPercent: Number(member.capacity_percent), availableFrom: member.available_from, availableUntil: member.available_until, active: member.active, notes: member.notes }
    }),
    leaves: (leaves ?? []).map((leave: { id: string; person_id: string; start_date: string; end_date: string; note: string | null }): PersonLeave => ({ id: leave.id, personId: leave.person_id, startDate: leave.start_date, endDate: leave.end_date, note: leave.note })),
    holidays: (holidays ?? []).map((holiday: { id: string; holiday_date: string; name: string; active: boolean }): PublicHoliday => ({ id: holiday.id, date: holiday.holiday_date, name: holiday.name, active: holiday.active })),
    allocations: (allocations ?? []).map((allocation: { id: string; project_quarter_id: string; person_id: string; allocated_days: number }): ProjectQuarterAllocation => ({ id: allocation.id, projectQuarterId: allocation.project_quarter_id, personId: allocation.person_id, allocatedDays: Number(allocation.allocated_days) })),
  }
}

export async function saveCapacityPlan(productSlug: string, quarterId: string, payload: unknown, client: SupabaseClient = getSupabaseClient()): Promise<void> {
  const { error } = await client.rpc('save_capacity_plan', { p_product_slug: productSlug, p_quarter_id: quarterId, p_payload: payload })
  if (error) throw mapRepositoryError(error.message)
}

export async function getProjectAllocations(productSlug: string, projectId: string, client: SupabaseClient = getSupabaseClient()): Promise<ProjectQuarterAllocation[]> {
  const { data, error } = await client.from('project_quarter_allocations').select('id, project_quarter_id, person_id, allocated_days, membership:project_quarters!inner(project_id, project:projects!inner(product:products!inner(slug)))').eq('membership.project_id', projectId).eq('membership.project.product.slug', productSlug)
  if (error) throw error
  return (data ?? []).map((allocation: { id: string; project_quarter_id: string; person_id: string; allocated_days: number }): ProjectQuarterAllocation => ({ id: allocation.id, projectQuarterId: allocation.project_quarter_id, personId: allocation.person_id, allocatedDays: Number(allocation.allocated_days) }))
}

export async function saveProjectEditWithAllocations(productSlug: string, projectId: string, expectedUpdatedAt: string, payload: ProjectEditPayload, allocations: Array<{ projectQuarterId: string; personId: string; allocatedDays: number }>, client: SupabaseClient = getSupabaseClient()): Promise<ProjectEditSaveResult> {
  const { data, error } = await client.rpc('save_project_edit_with_allocations', { p_product_slug: productSlug, p_project_id: projectId, p_expected_updated_at: expectedUpdatedAt, p_payload: payload, p_allocations: allocations })
  if (error) { if (error.message.includes('EDIT_PROJECT_STALE')) throw new ProjectEditStaleError(); if (error.message.includes('ALLOCATION_VALIDATION:')) throw new Error(capacityErrorMessage(error.message)); throw mapRepositoryError(error.message) }
  const result = data as { projectId?: unknown; updatedAt?: unknown } | null
  if (!result || typeof result.projectId !== 'string' || typeof result.updatedAt !== 'string') throw new Error('Edit Project RPC returned an invalid result.')
  return { projectId: result.projectId, updatedAt: result.updatedAt }
}

function capacityErrorMessage(message: string): string {
  if (message.includes('this designer is not part of the quarter capacity team')) return 'A designer allocation can only be saved when that designer is on the matching quarter capacity team. Add the designer to each affected quarter, or clear that allocation.'
  if (message.includes('add an estimate before allocating designer days')) return 'Add an estimate before allocating designer days.'
  if (message.includes('resolve this member')) return 'This team member has allocations and cannot be removed yet.'
  if (message.includes('leave entry could not')) return 'This leave entry could not be updated. Reload and try again.'
  if (message.includes('holiday could not')) return 'This holiday entry could not be updated. Reload and try again.'
  if (message.includes('team availability must intersect')) return 'This team member’s availability must overlap the selected quarter.'
  return 'We could not save capacity changes. Reload and try again.'
}

/**
 * Pure date-selection logic for "which quarter is `referenceDate` in,"
 * deliberately separated from the Supabase fetch so it is independently
 * testable (no client/network needed) if tests are added later. Compares
 * ISO ("YYYY-MM-DD") date strings lexicographically, which is equivalent to
 * chronological comparison for same-format dates — no hardcoded
 * Jan/Apr/Jul/Oct assumption; the quarter boundaries come entirely from the
 * `quarters` passed in.
 */
export function resolveCurrentQuarter(
  quarters: DbQuarter[],
  referenceDate: Date = new Date(),
): DbQuarter | null {
  const isoDate = referenceDate.toISOString().slice(0, 10)
  return (
    quarters.find((quarter) => isoDate >= quarter.start_date && isoDate <= quarter.end_date) ?? null
  )
}

export async function getCurrentQuarter(
  referenceDate: Date = new Date(),
  client: SupabaseClient = getSupabaseClient(),
): Promise<DbQuarter | null> {
  const quarters = await getQuarters(client)
  return resolveCurrentQuarter(quarters, referenceDate)
}

/**
 * The single nested select used by both getProjects() and
 * getProjectByKey(): it embeds every relation a DomainProject needs
 * (product, quarters, people/roles, links, attention, UX assessments) in
 * one PostgREST request, instead of issuing a separate query per relation
 * (N+1). `product:products!inner(...)` uses an inner join specifically so
 * `.eq('product.slug', ...)` can filter the top-level `projects` rows by
 * the related product's slug.
 */
const PROJECT_SELECT = `
  id,
  project_key,
  product:products!inner(slug, name),
  name,
  summary,
  goal,
  notes,
  milestone,
  priority,
  estimate_days,
  design_effort,
  status,
  is_blocked,
  blocker_note,
  ux_required,
  project_type,
  primary_artifact_type,
  done_date,
  archived,
  sort_order,
  created_at,
  last_activity_at,
  updated_at,
  project_quarters(membership_id:id, priority, estimate_days, source_size, notes, sort_order, quarter:quarters(id, label, year, quarter, start_date, end_date)),
  project_people(role, person:people(id, name)),
  project_links(id, type, label, url, sort_order),
  project_attention(id, type, note, created_at, resolved_at),
  ux_assessments(id, score, risk_level, summary, reasons, answers, risk_accepted, accepted_by_name, accepted_at, assessed_at, checker_version)
`

export interface ProjectQueryFilters {
  /** Omit to return both archived and non-archived projects. */
  archived?: boolean
}

/** Creates the complete project aggregate through one atomic database RPC. */
export async function createProject(
  productSlug: string,
  payload: ProjectCreatePayload,
  client: SupabaseClient = getSupabaseClient(),
): Promise<ProjectCreateResult> {
  const { data, error } = await client.rpc('create_project', { p_product_slug: productSlug, p_payload: payload })
  if (error) throw mapRepositoryError(error.message)
  const result = data as { projectId?: unknown; projectKey?: unknown } | null
  if (!result || typeof result.projectId !== 'string' || typeof result.projectKey !== 'string') {
    throw new Error('Create Project RPC returned an invalid result.')
  }
  return { projectId: result.projectId, projectKey: result.projectKey }
}

export interface CreateUxAssessmentPayload {
  checkerVersion: string
  answers: ShipCheckAnswers
  score: number
  riskLevel: UxRiskLevel
  summary: string
  reasons: string[]
  riskAccepted: UxRiskAccepted | null
  acceptedByName: string | null
}

/** Creates one immutable UX Ship Check through the controlled database RPC. */
export async function createUxAssessment(
  productSlug: string,
  projectId: string,
  payload: CreateUxAssessmentPayload,
  client: SupabaseClient = getSupabaseClient(),
): Promise<DomainUxAssessment> {
  const { data, error } = await client.rpc('create_ux_assessment', {
    p_product_slug: productSlug,
    p_project_id: projectId,
    p_payload: payload,
  })
  if (error) throw mapRepositoryError(error.message)
  const assessment = data as DbUxAssessment | null
  if (!assessment || typeof assessment.id !== 'string') throw new Error('UX Ship Check RPC returned an invalid result.')
  return {
    id: assessment.id,
    score: assessment.score,
    riskLevel: assessment.risk_level as UxRiskLevel,
    summary: assessment.summary,
    reasons: assessment.reasons,
    answers: assessment.answers,
    riskAccepted: assessment.risk_accepted as UxRiskAccepted | null,
    acceptedByName: assessment.accepted_by_name,
    acceptedAt: assessment.accepted_at,
    assessedAt: assessment.assessed_at,
    checkerVersion: assessment.checker_version,
  }
}

/** Deletes one UX assessment through the audited, project-scoped RPC. */
export async function deleteUxAssessment(
  productSlug: string,
  projectId: string,
  assessmentId: string,
  client: SupabaseClient = getSupabaseClient(),
): Promise<void> {
  const { error } = await client.rpc('delete_ux_assessment', {
    p_product_slug: productSlug,
    p_project_id: projectId,
    p_assessment_id: assessmentId,
  })
  if (error) throw mapRepositoryError(error.message)
}

function mapRepositoryError(message: string): Error {
  if (message.includes('PRODUCT_SCOPE_MISMATCH')) {
    return new Error('This project does not belong to the current Design Hub.')
  }
  return new Error(message)
}

/**
 * Converts one raw, relation-embedded `projects` row (Supabase/Postgres
 * shape, snake_case) into a DomainProject (application-facing shape,
 * camelCase). All Supabase-specific row-shape handling is confined to this
 * function — nothing outside src/lib/supabase/ should ever see a raw row.
 */
function mapRowToDomainProject(row: DbProjectWithRelations): DomainProject {
  const designers = row.project_people.filter((pp) => pp.role === 'designer').map((pp) => pp.person)
  const content = row.project_people.filter((pp) => pp.role === 'content').map((pp) => pp.person)
  const productManagers = row.project_people.filter((pp) => pp.role === 'pm').map((pp) => pp.person)
  const devLeads = row.project_people.filter((pp) => pp.role === 'dev_lead').map((pp) => pp.person)
  const contributors = row.project_people
    .filter((pp) => pp.role === 'contributor')
    .map((pp) => pp.person)

  const assessments: DomainUxAssessment[] = row.ux_assessments.map((assessment) => ({
    id: assessment.id,
    score: assessment.score,
    riskLevel: assessment.risk_level as UxRiskLevel,
    summary: assessment.summary,
    reasons: assessment.reasons,
    answers: assessment.answers,
    riskAccepted: assessment.risk_accepted as UxRiskAccepted | null,
    acceptedByName: assessment.accepted_by_name,
    acceptedAt: assessment.accepted_at,
    assessedAt: assessment.assessed_at,
    checkerVersion: assessment.checker_version,
  }))

  const assessmentHistory = assessments.slice().sort((first, second) => second.assessedAt.localeCompare(first.assessedAt))
  return {
    id: row.id,
    projectKey: row.project_key,
    product: { slug: row.product.slug, name: row.product.name },
    name: row.name,
    summary: row.summary,
    goal: row.goal,
    notes: row.notes,

    quarters: row.project_quarters.map((pq) => ({
      quarterId: pq.quarter.id,
      membershipId: pq.membership_id,
      label: pq.quarter.label,
      year: pq.quarter.year,
      quarter: pq.quarter.quarter,
      startDate: pq.quarter.start_date,
      endDate: pq.quarter.end_date,
      priority: pq.priority,
      estimateDays: pq.estimate_days,
      size: deriveProjectSize(pq.estimate_days),
      sourceSize: pq.source_size,
      notes: pq.notes,
      sortOrder: pq.sort_order,
    })),
    milestone: row.milestone,
    priority: row.priority,
    estimateDays: row.estimate_days,
    sortOrder: row.sort_order,
    size: deriveProjectSize(row.estimate_days),
    designEffort: row.design_effort,
    status: row.status,
    isBlocked: row.is_blocked,
    blockerNote: row.blocker_note,
    uxRequired: row.ux_required,
    projectType: row.project_type,
    primaryArtifactType: row.primary_artifact_type,
    doneDate: row.done_date,
    archived: row.archived,

    designers,
    content,
    productManagers,
    devLeads,
    contributors,

    links: row.project_links.map((link) => ({
      id: link.id,
      type: link.type,
      label: link.label,
      url: link.url,
      sortOrder: link.sort_order,
    })),

    unresolvedAttention: row.project_attention
      .filter((attention) => attention.resolved_at === null)
      .map((attention) => ({
        id: attention.id,
        type: attention.type,
        note: attention.note,
        createdAt: attention.created_at,
      })),

    latestAssessment: pickLatestAssessment(assessmentHistory),
    assessments: assessmentHistory,

    createdAt: row.created_at,
    prototypeUpdatedAt: row.last_activity_at,
    updatedAt: row.updated_at,
  }
}

function mapRowToProjectEditRead(row: DbProjectWithRelations): ProjectEditReadModel {
  return {
    project: mapRowToDomainProject(row),
    attentionHistory: row.project_attention.map((attention) => ({
      id: attention.id,
      type: attention.type,
      note: attention.note,
      createdAt: attention.created_at,
      resolvedAt: attention.resolved_at,
    })),
  }
}

export async function getProjects(
  productSlug: string,
  filters?: ProjectQueryFilters,
  client: SupabaseClient = getSupabaseClient(),
): Promise<DomainProject[]> {
  let query = client.from('projects').select(PROJECT_SELECT).eq('product.slug', productSlug)
  if (filters?.archived !== undefined) {
    query = query.eq('archived', filters.archived)
  }

  const { data, error } = await query
  if (error) throw error
  return (data as unknown as DbProjectWithRelations[]).map(mapRowToDomainProject)
}

export async function getProjectByKey(
  productSlug: string,
  projectKey: string,
  client: SupabaseClient = getSupabaseClient(),
): Promise<DomainProject | null> {
  const { data, error } = await client
    .from('projects')
    .select(PROJECT_SELECT)
    .eq('product.slug', productSlug)
    .eq('project_key', projectKey)
    .maybeSingle()
  if (error) throw error
  return data ? mapRowToDomainProject(data as unknown as DbProjectWithRelations) : null
}

/**
 * Edit-only project read. It is deliberately separate so resolved attention
 * history is not added to the normal board/drawer display contract.
 */
export async function getProjectEditByKey(
  productSlug: string,
  projectKey: string,
  client: SupabaseClient = getSupabaseClient(),
): Promise<ProjectEditReadModel | null> {
  const { data, error } = await client
    .from('projects')
    .select(PROJECT_SELECT)
    .eq('product.slug', productSlug)
    .eq('project_key', projectKey)
    .maybeSingle()
  if (error) throw error
  return data ? mapRowToProjectEditRead(data as unknown as DbProjectWithRelations) : null
}

/**
 * Binds a shell session to one configured product. This keeps product context
 * explicit at the boundary while making accidental unscoped UI calls harder.
 */
export function createProductRepository(productSlug: string, client?: SupabaseClient) {
  const withClient = <T>(operation: (resolvedClient: SupabaseClient | undefined) => Promise<T>) => operation(client)
  return {
    productSlug,
    getProjects: (filters?: ProjectQueryFilters) => withClient((resolvedClient) => getProjects(productSlug, filters, resolvedClient)),
    getProjectByKey: (projectKey: string) => withClient((resolvedClient) => getProjectByKey(productSlug, projectKey, resolvedClient)),
    getProjectEditByKey: (projectKey: string) => withClient((resolvedClient) => getProjectEditByKey(productSlug, projectKey, resolvedClient)),
    getPeople: () => withClient((resolvedClient) => getPeople(resolvedClient)),
    getQuarters: () => withClient((resolvedClient) => getQuarters(resolvedClient)),
    getCurrentQuarter: () => withClient((resolvedClient) => getCurrentQuarter(new Date(), resolvedClient)),
    getCapacityContext: (quarter: { id: string; label: string; startDate: string; endDate: string }) => withClient((resolvedClient) => getCapacityContext(productSlug, quarter, resolvedClient)),
    getProjectAllocations: (projectId: string) => withClient((resolvedClient) => getProjectAllocations(productSlug, projectId, resolvedClient)),
    createProject: (payload: ProjectCreatePayload) => withClient((resolvedClient) => createProject(productSlug, payload, resolvedClient)),
    saveProjectEditWithAllocations: (projectId: string, expectedUpdatedAt: string, payload: ProjectEditPayload, allocations: Array<{ projectQuarterId: string; personId: string; allocatedDays: number }>) => withClient((resolvedClient) => saveProjectEditWithAllocations(productSlug, projectId, expectedUpdatedAt, payload, allocations, resolvedClient)),
    createUxAssessment: (projectId: string, payload: CreateUxAssessmentPayload) => withClient((resolvedClient) => createUxAssessment(productSlug, projectId, payload, resolvedClient)),
    deleteUxAssessment: (projectId: string, assessmentId: string) => withClient((resolvedClient) => deleteUxAssessment(productSlug, projectId, assessmentId, resolvedClient)),
    saveCapacityPlan: (quarterId: string, payload: unknown) => withClient((resolvedClient) => saveCapacityPlan(productSlug, quarterId, payload, resolvedClient)),
  }
}

export type ProductRepository = ReturnType<typeof createProductRepository>
