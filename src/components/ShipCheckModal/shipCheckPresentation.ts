import type { UxRiskAccepted } from '../../domain/project.ts'

export const NOT_RECORDED = 'Not recorded'

export function reasonsList(reasons: unknown): string[] {
  if (Array.isArray(reasons)) return reasons.filter((reason): reason is string => typeof reason === 'string')
  if (typeof reasons === 'string' && reasons.length > 0) return [reasons]
  return []
}

export function riskAcceptedLabel(riskAccepted: UxRiskAccepted | null): string {
  if (riskAccepted === 'yes') return 'Yes'
  if (riskAccepted === 'no') return 'No'
  if (riskAccepted === 'unknown') return 'Unknown'
  return NOT_RECORDED
}
