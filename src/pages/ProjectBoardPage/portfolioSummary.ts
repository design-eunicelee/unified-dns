import { deriveProjectSize, type ProjectSize } from '../../domain/size.ts'
import type { DomainProject, UxRiskLevel } from '../../domain/project.ts'
import { getUxHealthPresentation } from '../../features/uxShipCheck/uxHealthModel.ts'
import { domainStatusLabels, domainStatusOrder } from './boardProject.ts'

export type PortfolioDrillDown = 'blocked' | 'not_assessed' | 'ux_not_required' | 'missing_estimate' | 'missing_priority' | 'missing_designer' | 'missing_pm' | 'attention' | 'priority_p0' | 'priority_p1' | 'priority_p2' | 'priority_p3' | 'size_xs' | 'size_s' | 'size_m' | 'size_l' | 'size_xl'
export type UxHealthBucket = 'ship_it' | 'ship_and_monitor' | 'hold_for_fixes' | 'stop_and_rethink'

const priorities = ['P0', 'P1', 'P2', 'P3'] as const
const sizes: ProjectSize[] = ['XS', 'S', 'M', 'L', 'XL']
const progressedStatuses = new Set(['discovery', 'in_progress', 'in_review', 'stakeholder_changes', 'in_dev_locked', 'dev_changes', 'qa_review', 'released'])

const uxHealthBucketDefinitions: Array<{ bucket: UxHealthBucket; risks: UxRiskLevel[] }> = [
  { bucket: 'ship_it', risks: ['none', 'low'] },
  { bucket: 'ship_and_monitor', risks: ['medium'] },
  { bucket: 'hold_for_fixes', risks: ['high'] },
  { bucket: 'stop_and_rethink', risks: ['critical'] },
]

export const uxHealthBuckets: Array<{ bucket: UxHealthBucket; label: string; risks: UxRiskLevel[]; color: string }> = uxHealthBucketDefinitions.map(({ bucket, risks }) => {
  const presentation = getUxHealthPresentation(risks[0])
  return { bucket, risks, label: presentation.verdict, color: presentation.color }
})

export interface PortfolioSummary {
  projectCount: number
  estimatedDays: number | null
  estimatedProjectCount: number | null
  blockedCount: number
  uxRequiredCount: number
  reviewedUxRequiredCount: number
  notAssessedCount: number
  uxNotRequiredCount: number
  attentionProjectCount: number
  quarterProgress: { eligibleCount: number; progressedCount: number; percentage: number } | null
  statusDistribution: Array<{ status: string; label: string; count: number }>
  priorityMix: Array<{ label: string; count: number }> | null
  sizeMix: Array<{ label: string; count: number }> | null
  ownership: { designerAssigned: number; pmAssigned: number } | null
  planningGaps: { any: number; estimate: number; priority: number; designer: number; pm: number } | null
  uxHealthDistribution: Array<{ bucket: UxHealthBucket; label: string; count: number; color: string }>
  drillDownProjectIds: Record<PortfolioDrillDown, Set<string>>
}

/** Pure quarter-aware portfolio facts from the canonical loaded project model. */
export function buildPortfolioSummary(projects: DomainProject[], selectedQuarter: string, allQuartersValue: string): PortfolioSummary {
  const quarterSpecific = selectedQuarter !== allQuartersValue
  const ids: Record<PortfolioDrillDown, Set<string>> = {
    blocked: new Set(), not_assessed: new Set(), ux_not_required: new Set(), missing_estimate: new Set(), missing_priority: new Set(), missing_designer: new Set(), missing_pm: new Set(), attention: new Set(),
    priority_p0: new Set(), priority_p1: new Set(), priority_p2: new Set(), priority_p3: new Set(), size_xs: new Set(), size_s: new Set(), size_m: new Set(), size_l: new Set(), size_xl: new Set(),
  }
  const statusCounts = new Map<string, number>(), priorityCounts = new Map<string, number>(), sizeCounts = new Map<string, number>(), uxCounts = new Map<UxHealthBucket, number>()
  let estimatedDays = 0, estimatedProjectCount = 0, uxRequiredCount = 0, reviewedUxRequiredCount = 0, designerAssigned = 0, pmAssigned = 0, eligibleCount = 0, progressedCount = 0

  for (const project of projects) {
    const planning = quarterSpecific ? project.quarters.find((quarter) => quarter.label === selectedQuarter) : undefined
    statusCounts.set(project.status, (statusCounts.get(project.status) ?? 0) + 1)
    if (project.isBlocked) ids.blocked.add(project.id)
    if (project.unresolvedAttention.length > 0) ids.attention.add(project.id)
    if (!project.uxRequired) ids.ux_not_required.add(project.id)
    if (project.uxRequired) {
      uxRequiredCount += 1
      if (!project.latestAssessment) ids.not_assessed.add(project.id)
      else {
        reviewedUxRequiredCount += 1
        const bucket = uxHealthBuckets.find(({ risks }) => risks.includes(project.latestAssessment!.riskLevel))?.bucket
        if (bucket) uxCounts.set(bucket, (uxCounts.get(bucket) ?? 0) + 1)
      }
    }
    if (!planning) continue
    if (!project.isBlocked && project.status !== 'parked') {
      eligibleCount += 1
      if (progressedStatuses.has(project.status)) progressedCount += 1
    }
    if (planning.estimateDays === null) ids.missing_estimate.add(project.id)
    else { estimatedDays += planning.estimateDays; estimatedProjectCount += 1 }
    if (planning.priority === null) ids.missing_priority.add(project.id)
    else ids[`priority_${planning.priority.toLowerCase()}` as 'priority_p0' | 'priority_p1' | 'priority_p2' | 'priority_p3'].add(project.id)
    priorityCounts.set(planning.priority ?? 'Not set', (priorityCounts.get(planning.priority ?? 'Not set') ?? 0) + 1)
    const size = deriveProjectSize(planning.estimateDays)
    if (size) ids[`size_${size.toLowerCase()}` as 'size_xs' | 'size_s' | 'size_m' | 'size_l' | 'size_xl'].add(project.id)
    sizeCounts.set(size ?? 'Not estimated', (sizeCounts.get(size ?? 'Not estimated') ?? 0) + 1)
    if (project.designers.length === 0) ids.missing_designer.add(project.id)
    else designerAssigned += 1
    if (project.productManagers.length === 0) ids.missing_pm.add(project.id)
    else pmAssigned += 1
  }

  const planningGapIds = new Set([...ids.missing_estimate, ...ids.missing_priority, ...ids.missing_designer, ...ids.missing_pm])
  return {
    projectCount: projects.length, estimatedDays: quarterSpecific ? estimatedDays : null, estimatedProjectCount: quarterSpecific ? estimatedProjectCount : null,
    blockedCount: ids.blocked.size, uxRequiredCount, reviewedUxRequiredCount, notAssessedCount: ids.not_assessed.size, uxNotRequiredCount: ids.ux_not_required.size, attentionProjectCount: ids.attention.size,
    quarterProgress: quarterSpecific && eligibleCount > 0 ? { eligibleCount, progressedCount, percentage: Math.round((progressedCount / eligibleCount) * 100) } : null,
    statusDistribution: domainStatusOrder.map((status) => ({ status, label: domainStatusLabels[status] ?? status, count: statusCounts.get(status) ?? 0 })).filter(({ count }) => count > 0),
    priorityMix: quarterSpecific ? [...priorities, 'Not set'].map((label) => ({ label, count: priorityCounts.get(label) ?? 0 })) : null,
    sizeMix: quarterSpecific ? [...sizes, 'Not estimated'].map((label) => ({ label, count: sizeCounts.get(label) ?? 0 })) : null,
    ownership: quarterSpecific ? { designerAssigned, pmAssigned } : null,
    planningGaps: quarterSpecific ? { any: planningGapIds.size, estimate: ids.missing_estimate.size, priority: ids.missing_priority.size, designer: ids.missing_designer.size, pm: ids.missing_pm.size } : null,
    uxHealthDistribution: uxHealthBuckets.map(({ bucket, label, color }) => ({ bucket, label, color, count: uxCounts.get(bucket) ?? 0 })),
    drillDownProjectIds: ids,
  }
}
