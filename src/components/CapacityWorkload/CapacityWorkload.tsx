import { useEffect, useMemo, useState } from 'react'
import { Button, ButtonType } from '@digicert/dcone-common-ui'
import type { DomainProject } from '../../domain/project.ts'
import { buildCapacitySummary, formatCapacityDays, type CapacityContext } from '../../domain/capacity.ts'
import type { ProductRepository } from '../../lib/supabase/repository.ts'
import type { DbPerson, DbQuarter } from '../../lib/supabase/types.ts'
import { CapacityManagerDrawer } from './CapacityManagerDrawer.tsx'
import styles from '../../styles/board.module.scss'

const days = formatCapacityDays
interface Props { repository: ProductRepository; projects: DomainProject[]; quarters: DbQuarter[]; selectedQuarter: string; allQuartersValue: string }

export function CapacityWorkload({ repository, projects, quarters, selectedQuarter, allQuartersValue }: Props) {
  const [expanded, setExpanded] = useState(false); const [context, setContext] = useState<CapacityContext>(); const [people, setPeople] = useState<DbPerson[]>([]); const [manageOpen, setManageOpen] = useState(false); const [error, setError] = useState<string>()
  // Capacity is quarter-scoped, not project-scoped: a newly onboarded
  // product can configure its team before its first project exists.
  const quarter = useMemo(() => quarters.find((item) => item.label === selectedQuarter), [quarters, selectedQuarter])
  useEffect(() => { let cancelled = false; if (selectedQuarter === allQuartersValue || !quarter) return; repository.getCapacityContext({ id: quarter.id, label: quarter.label, startDate: quarter.start_date, endDate: quarter.end_date }).then((value) => !cancelled && setContext(value)).catch((reason: unknown) => !cancelled && setError(reason instanceof Error ? reason.message : 'Could not load capacity.')); return () => { cancelled = true } }, [quarter, selectedQuarter, allQuartersValue, repository])
  if (selectedQuarter === allQuartersValue) return <section className={styles.capacityWorkload}><h2>Capacity &amp; workload</h2><p>Select a quarter to view capacity and workload.</p></section>
  if (!quarter) return null
  const activeContext = context?.quarter.id === quarter.id ? context : undefined
  const summary = activeContext && buildCapacitySummary(projects, activeContext)
  const reload = async () => { const next = await repository.getCapacityContext({ id: quarter.id, label: quarter.label, startDate: quarter.start_date, endDate: quarter.end_date }); setContext(next); setPeople(await repository.getPeople()) }
  const configured = Boolean(activeContext?.teamMembers.some((member) => member.active))
  return <section className={styles.capacityWorkload} aria-labelledby="capacity-workload-title">
    <div className={styles.summaryCompactHeader}><div><p className={styles.summaryEyebrow}>Active project planning</p><h2 id="capacity-workload-title">Capacity &amp; workload</h2></div><button type="button" className={styles.detailsToggle} aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>{expanded ? '⌃' : '⌄'}</button></div>
    {error ? <p>{error}</p> : !summary || !activeContext ? <p>Loading capacity…</p> : !configured ? <div className={styles.capacityEmpty}><strong>Capacity not configured</strong><p>Set up team availability, leave, and allocations for this quarter before reviewing capacity.</p><Button type="button" buttonType={ButtonType.PRIMARY} onClick={async () => { setPeople(await repository.getPeople()); setManageOpen(true) }}>Set up team &amp; capacity</Button></div> : <><div className={styles.capacityMetrics}><div><span>Capacity</span><strong>{days(summary.teamCapacity)}</strong></div><div><span>Planned</span><strong>{days(summary.plannedDemand)}</strong><small>{summary.estimatedProjectCount} of {summary.projectCount} projects estimated</small></div><div><span>Planned utilization</span><strong>{summary.plannedUtilization === null ? '—' : `${Math.round(summary.plannedUtilization * 100)}%`}</strong></div><div><span>Remaining</span><strong>{summary.remainingCapacity < 0 ? `Over by ${days(-summary.remainingCapacity)}` : days(summary.remainingCapacity)}</strong><small>{days(summary.unallocatedDemand)} unallocated</small></div></div>{expanded && <div className={styles.capacityExpanded}><div className={styles.capacityHeading}><div><h3>Team workload</h3><p>{activeContext.holidays.filter((holiday) => holiday.active).length} public holidays · {activeContext.leaves.length} leave records</p></div><Button buttonType={ButtonType.SECONDARY} type="button" onClick={async () => { setPeople(await repository.getPeople()); setManageOpen(true) }}>Manage team &amp; leave</Button></div><table className={styles.workloadTable}><thead><tr><th>Designer</th><th>Capacity</th><th>Allocated</th><th>Remaining</th><th>Planned load</th></tr></thead><tbody>{summary.workloads.map((workload) => <tr key={workload.member.id}><th>{workload.member.name}</th><td>{days(workload.capacity)}</td><td>{days(workload.allocated)}</td><td>{workload.remaining < 0 ? `Over by ${days(-workload.remaining)}` : days(workload.remaining)}</td><td>{workload.plannedLoad === null ? '—' : `${Math.round(workload.plannedLoad * 100)}%`}</td></tr>)}</tbody></table></div>}</>}
    {activeContext && <CapacityManagerDrawer repository={repository} key={JSON.stringify(activeContext)} open={manageOpen} context={activeContext} people={people} onClose={() => setManageOpen(false)} onSaved={reload} />}
  </section>
}
