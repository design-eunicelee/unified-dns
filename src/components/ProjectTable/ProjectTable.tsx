import { Tag, TagType } from '@digicert/dcone-common-ui'
import { riskLevelStyles } from '../../pages/ProjectBoardPage/boardProject.ts'
import type { BoardProject } from '../../pages/ProjectBoardPage/boardProject.ts'
import { formatSize, resolvePlanningQuarter } from '../../pages/ProjectBoardPage/quarterContext.ts'
import { LinkList } from '../LinkList/LinkList'
import { Person } from '../Person/Person'
import { StatusBadge } from '../StatusBadge/StatusBadge'
import styles from '../../styles/board.module.scss'

export type SortColumn = 'name' | 'status' | 'designer' | 'pm' | 'devLead' | 'uxRating' | 'priority' | 'size' | 'estimate'
export type SortDirection = 'asc' | 'desc'

interface ProjectTableProps {
  projects: BoardProject[]
  sortColumn?: SortColumn
  sortDirection: SortDirection
  pageSelectedQuarter: string
  allQuartersValue: string
  currentQuarterLabel?: string
  onSort: (column: SortColumn) => void
  onOpenShipCheck: (project: BoardProject) => void
  onRunUxShipCheck: (project: BoardProject) => void
  onOpenDetails: (project: BoardProject) => void
}

const EMPTY = '—'

const columns: Array<{ key?: SortColumn; label: string }> = [
  { key: 'name', label: 'Project' },
  { key: 'status', label: 'Status' },
  { key: 'priority', label: 'Priority' },
  { key: 'size', label: 'Size' },
  { key: 'estimate', label: 'Estimate' },
  { key: 'designer', label: 'Designer' },
  { key: 'pm', label: 'PM' },
  { key: 'devLead', label: 'Dev Lead' },
  { label: 'Links' },
  { key: 'uxRating', label: 'UX Rating' },
]

export function ProjectTable(props: ProjectTableProps) {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.planningTable}>
        <colgroup>
          {[22, 10, 5, 4, 6, 11, 10, 11, 11, 10].map((width, index) => <col key={index} style={{ width: `${width}%` }} />)}
        </colgroup>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.label} aria-sort={
                column.key && props.sortColumn === column.key
                  ? props.sortDirection === 'asc' ? 'ascending' : 'descending'
                  : undefined
              }>
                {column.key ? (
                  <button type="button" onClick={() => props.onSort(column.key!)}>
                    {column.label}
                    <span aria-hidden="true">
                      {props.sortColumn === column.key && props.sortDirection === 'desc' ? '▼' : '▲'}
                    </span>
                  </button>
                ) : column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {props.projects.map((project) => {
            const ux = project.latestAssessment ? riskLevelStyles[project.latestAssessment.riskLevel] : undefined
            const planningQuarter = resolvePlanningQuarter(
              project.raw.quarters,
              props.pageSelectedQuarter,
              props.allQuartersValue,
              props.currentQuarterLabel,
            )
            return (
              <tr key={project.id} className={project.status === 'parked' ? styles.parked : ''}>
                <td>
                  <button
                    type="button"
                    className={styles.tableTitleButton}
                    onClick={() => props.onOpenDetails(project)}
                    aria-label={`Open details for ${project.name}`}
                  >
                    <strong>{project.name}</strong>
                  </button>
                  {project.raw.archived && <Tag type={TagType.GENERIC}>Archived</Tag>}
                  <small title={project.summary} className={project.summary.startsWith('Content needs added') ? styles.placeholder : undefined}>
                    {project.summary}
                  </small>
                </td>
                <td>
                  <StatusBadge
                    label={project.statusLabel}
                    foreground={project.statusStyle.foreground}
                    background={project.statusStyle.background}
                    locked={project.statusStyle.locked}
                    muted={project.status === 'parked'}
                  />
                  {project.isBlocked && <div><small>Blocked</small></div>}
                  {!project.uxRequired && <div><small>No UX Required</small></div>}
                </td>
                <td>{planningQuarter?.priority ?? EMPTY}</td>
                <td>{formatSize(planningQuarter?.size ?? null)}</td>
                <td>{planningQuarter?.estimateDays != null ? `${planningQuarter.estimateDays}d` : EMPTY}</td>
                <td><Person compact person={project.people.designer} /></td>
                <td><Person compact person={project.people.pm} /></td>
                <td><Person compact person={project.people.devLead} /></td>
                <td><LinkList compact links={project.links} /></td>
                <td>
                  {ux ? (
                    <button
                      type="button"
                      className={styles.uxChip}
                      style={{ background: ux.color }}
                      onClick={() => props.onOpenShipCheck(project)}
                    >
                      {ux.label} <span>{project.latestAssessment?.score != null ? `${project.latestAssessment.score} / 16` : ''}</span>
                    </button>
                  ) : (
                    project.uxRequired ? <button type="button" className={`${styles.uxChip} ${styles.uxUnset}`} onClick={() => props.onRunUxShipCheck(project)}>Add UX Rating</button> : <span className={`${styles.uxChip} ${styles.uxUnset}`}>UX review not required</span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
