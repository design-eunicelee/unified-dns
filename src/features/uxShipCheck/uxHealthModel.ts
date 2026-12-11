import type { UxRiskAccepted, UxRiskLevel } from '../../domain/project.ts'

export interface UxHealthDisplayData {
  riskLevel: UxRiskLevel
  score: number | null
  summary: string | null
  reasons: unknown
  assessedAt?: string
  riskAccepted?: 'yes' | 'no' | 'unknown' | null
  acceptedByName?: string | null
  acceptedAt?: string | null
}

const bandForRisk: Record<UxRiskLevel, 'green' | 'yellow' | 'orange' | 'red'> = {
  none: 'green', low: 'green', medium: 'yellow', high: 'orange', critical: 'red',
}

const bandPresentation = {
  green: { risk: 'Low usability risk', verdict: 'Ship it', color: '#1F9D6B', marker: 12.5 },
  yellow: { risk: 'Moderate risk', verdict: 'Ship and monitor', color: '#E0A200', marker: 37.5 },
  orange: { risk: 'High risk', verdict: 'Hold for fixes', color: '#E8722C', marker: 62.5 },
  red: { risk: 'Critical', verdict: 'Stop and rethink', color: '#D23B3B', marker: 87.5 },
} as const

export function getUxHealthPresentation(riskLevel: UxRiskLevel) {
  return bandPresentation[bandForRisk[riskLevel]]
}

export function reasonLines(reasons: unknown): string[] {
  return Array.isArray(reasons)
    ? reasons.filter((reason): reason is string => typeof reason === 'string' && reason.trim().length > 0)
    : []
}

export function riskAcceptanceLabel(riskAccepted: UxRiskAccepted | null): string {
  if (riskAccepted === 'yes') return 'Accepted'
  if (riskAccepted === 'no') return 'Not accepted'
  return 'Unknown'
}
