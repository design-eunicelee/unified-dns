import type { DomainProject } from './project.ts'

export interface CapacityTeamMember {
  id: string
  personId: string
  name: string
  capacityPercent: number
  availableFrom: string | null
  availableUntil: string | null
  active: boolean
  notes: string | null
}

export interface PersonLeave {
  id: string
  personId: string
  startDate: string
  endDate: string
  note: string | null
}

export interface PublicHoliday { id: string; date: string; name: string; active: boolean }
export interface ProjectQuarterAllocation { id: string; projectQuarterId: string; personId: string; allocatedDays: number }

export interface CapacityContext {
  quarter: { id: string; label: string; startDate: string; endDate: string }
  teamMembers: CapacityTeamMember[]
  leaves: PersonLeave[]
  holidays: PublicHoliday[]
  allocations: ProjectQuarterAllocation[]
}

const DAY = 86_400_000
function utc(value: string): number { return Date.parse(`${value}T00:00:00Z`) }
function iso(time: number): string { return new Date(time).toISOString().slice(0, 10) }
function clampRange(start: string, end: string, lower: string, upper: string): [string, string] | null {
  const from = Math.max(utc(start), utc(lower)); const to = Math.min(utc(end), utc(upper))
  return from <= to ? [iso(from), iso(to)] : null
}

/** Inclusive planning-date helpers. Dates are deliberately calendar dates, never local timestamps. */
export function workingDaysBetween(start: string, end: string): string[] {
  const days: string[] = []
  for (let time = utc(start); time <= utc(end); time += DAY) {
    const weekday = new Date(time).getUTCDay()
    if (weekday !== 0 && weekday !== 6) days.push(iso(time))
  }
  return days
}

export function capacityForMember(member: CapacityTeamMember, context: CapacityContext): number {
  if (!member.active) return 0
  const range = clampRange(member.availableFrom ?? context.quarter.startDate, member.availableUntil ?? context.quarter.endDate, context.quarter.startDate, context.quarter.endDate)
  if (!range) return 0
  const unavailable = new Set(context.holidays.filter((holiday) => holiday.active).map((holiday) => holiday.date))
  for (const leave of context.leaves.filter((item) => item.personId === member.personId)) {
    const leaveRange = clampRange(leave.startDate, leave.endDate, range[0], range[1])
    if (leaveRange) workingDaysBetween(...leaveRange).forEach((date) => unavailable.add(date))
  }
  const available = workingDaysBetween(...range).filter((date) => !unavailable.has(date)).length
  return available * (member.capacityPercent / 100)
}

export interface CapacitySummary {
  teamCapacity: number; plannedDemand: number; allocatedDemand: number; unallocatedDemand: number
  remainingCapacity: number; plannedUtilization: number | null; projectCount: number; estimatedProjectCount: number
  workloads: Array<{ member: CapacityTeamMember; capacity: number; allocated: number; remaining: number; plannedLoad: number | null }>
}

export function buildCapacitySummary(projects: DomainProject[], context: CapacityContext): CapacitySummary {
  const activeProjects = projects.filter((project) => !project.archived)
  const memberships = new Map(activeProjects.flatMap((project) => project.quarters).filter((quarter) => quarter.quarterId === context.quarter.id).map((quarter) => [quarter.membershipId, quarter]))
  const plannedDemand = [...memberships.values()].reduce((total, membership) => total + (membership.estimateDays ?? 0), 0)
  const projectCount = memberships.size
  const estimatedProjectCount = [...memberships.values()].filter((membership) => membership.estimateDays !== null).length
  const allocations = context.allocations.filter((allocation) => memberships.has(allocation.projectQuarterId))
  const allocatedDemand = allocations.reduce((total, allocation) => total + allocation.allocatedDays, 0)
  const workloads = context.teamMembers.filter((member) => member.active).map((member) => {
    const capacity = capacityForMember(member, context)
    const allocated = allocations.filter((allocation) => allocation.personId === member.personId).reduce((total, allocation) => total + allocation.allocatedDays, 0)
    return { member, capacity, allocated, remaining: capacity - allocated, plannedLoad: capacity === 0 ? null : allocated / capacity }
  })
  const teamCapacity = workloads.reduce((total, workload) => total + workload.capacity, 0)
  return { teamCapacity, plannedDemand, allocatedDemand, unallocatedDemand: Math.max(0, plannedDemand - allocatedDemand), remainingCapacity: teamCapacity - plannedDemand, plannedUtilization: teamCapacity === 0 ? null : plannedDemand / teamCapacity, projectCount, estimatedProjectCount, workloads }
}

/** V1 presentation: preserve fractional calculation values and show at most one decimal day. */
const dayFormatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 })
export function formatCapacityDays(value: number): string { return `${dayFormatter.format(value)}d` }
