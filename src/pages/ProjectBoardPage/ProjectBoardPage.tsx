import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Alert,
  AlertTypes,
  Button,
  ButtonType,
  Spinner,
  SpinnerAlignmentTypes,
  SpinnerSizeTypes,
  ToasterContainer,
} from '@digicert/dcone-common-ui'
import { BoardHeader, ALL_QUARTERS } from '../../components/BoardHeader/BoardHeader'
import { designHubConfig } from '../../../design-hub.config.ts'
import { productRepository } from '../../app/productRepository.ts'
import { ProjectCard } from '../../components/ProjectCard/ProjectCard'
import { ProjectDrawer } from '../../components/ProjectDrawer/ProjectDrawer'
import { ProjectTable } from '../../components/ProjectTable/ProjectTable'
import type { SortColumn, SortDirection } from '../../components/ProjectTable/ProjectTable'
import { ProjectToolbar } from '../../components/ProjectToolbar/ProjectToolbar'
import type { ArchiveScope, ViewMode } from '../../components/ProjectToolbar/ProjectToolbar'
import { PortfolioSummary } from '../../components/PortfolioSummary/PortfolioSummary'
import { CapacityWorkload } from '../../components/CapacityWorkload/CapacityWorkload'
import { ShipCheckModal } from '../../components/ShipCheckModal/ShipCheckModal'
import { UxShipCheckModal } from '../../features/uxShipCheck/UxShipCheckModal.tsx'
import type { UxRiskLevel } from '../../domain/project.ts'
import type { DbQuarter } from '../../lib/supabase/types.ts'
import {
  domainStatusOrder,
  matchesNameFilter,
  toBoardProject,
  uxRatingBucket,
} from './boardProject.ts'
import type { BoardProject } from './boardProject.ts'
import { resolvePlanningQuarter } from './quarterContext.ts'
import { buildPortfolioSummary, uxHealthBuckets } from './portfolioSummary.ts'
import type { PortfolioDrillDown, UxHealthBucket } from './portfolioSummary.ts'
import { useProjects } from './useProjects.ts'
import styles from '../../styles/board.module.scss'

const statusRank = new Map(domainStatusOrder.map((status, index) => [status, index]))

function getSortValue(project: BoardProject, column: SortColumn) {
  if (column === 'designer') return project.people.designer.name
  if (column === 'pm') return project.people.pm.name
  if (column === 'devLead') return project.people.devLead.name
  if (column === 'name') return project.name
  if (column === 'status') return project.statusLabel
  return ''
}

export function ProjectBoardPage() {
  const { retry, refresh, ...loadState } = useProjects(productRepository)
  const [quarters, setQuarters] = useState<DbQuarter[]>([])
  const [currentQuarterLabel, setCurrentQuarterLabel] = useState<string>()
  const [selectedQuarter, setSelectedQuarter] = useState<string>(ALL_QUARTERS)

  useEffect(() => {
    let cancelled = false
    Promise.all([productRepository.getQuarters(), productRepository.getCurrentQuarter()])
      .then(([allQuarters, current]) => {
        if (cancelled) return
        setQuarters(allQuarters)
        setCurrentQuarterLabel(current?.label)
        setSelectedQuarter(current?.label ?? ALL_QUARTERS)
      })
      .catch(() => {
        // Quarter selector is a convenience on top of the main project
        // load; if it fails, default to "All quarters" rather than
        // blocking the whole board on a second, smaller request.
        if (!cancelled) setSelectedQuarter(ALL_QUARTERS)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const [query, setQuery] = useState('')
  const [statuses, setStatuses] = useState<string[]>([])
  const [designers, setDesigners] = useState<string[]>([])
  const [pms, setPms] = useState<string[]>([])
  const [devLeads, setDevLeads] = useState<string[]>([])
  const [uxRatings, setUxRatings] = useState<Array<UxRiskLevel | 'not_assessed'>>([])
  const [portfolioDrillDown, setPortfolioDrillDown] = useState<PortfolioDrillDown>()
  const [archiveScope, setArchiveScope] = useState<ArchiveScope>('active')
  const [view, setView] = useState<ViewMode>('cards')
  const [sortColumn, setSortColumn] = useState<SortColumn>()
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')
  const [selectedProject, setSelectedProject] = useState<BoardProject>()
  const [shipCheckProject, setShipCheckProject] = useState<BoardProject>()
  const closeShipCheck = useCallback(() => setSelectedProject(undefined), [])
  const [detailsProject, setDetailsProject] = useState<BoardProject>()
  const [createdProjectId, setCreatedProjectId] = useState<string>()
  const [createOpen, setCreateOpen] = useState(false)
  const [detailsDirty, setDetailsDirty] = useState(false)
  const runUxShipCheck = useCallback((project: BoardProject) => {
    setSelectedProject(undefined)
    setDetailsProject(undefined)
    setShipCheckProject(project)
  }, [])
  const [lifecycleNotice, setLifecycleNotice] = useState<{
    id: number
    title: string
    description: string
  }>()
  const closeDetails = useCallback(() => {
    setDetailsProject(undefined)
    setCreatedProjectId(undefined)
  }, [])
  const closeCreate = useCallback(() => setCreateOpen(false), [])

  const allBoardProjects = useMemo(
    () => (loadState.status === 'ready' ? loadState.projects.map(toBoardProject) : []),
    [loadState],
  )

  const scopedBoardProjects = useMemo(
    () => allBoardProjects.filter((project) => (
      archiveScope === 'all' || project.raw.archived === (archiveScope === 'archived')
    )),
    [allBoardProjects, archiveScope],
  )

  // Only show quarters with at least one project assigned, plus the current
  // DigiCert quarter (even with zero projects) — never every seeded
  // reference-table quarter, which would include empty future quarters.
  const availableQuarters = useMemo(() => {
    const usedLabels = new Set(scopedBoardProjects.flatMap((project) => project.quarters))
    return quarters.filter((quarter) => usedLabels.has(quarter.label) || quarter.label === currentQuarterLabel)
  }, [scopedBoardProjects, currentQuarterLabel, quarters])

  const quarterProjects = useMemo(
    () => selectedQuarter === ALL_QUARTERS
      ? scopedBoardProjects
      : scopedBoardProjects.filter((project) => project.quarters.includes(selectedQuarter)),
    [scopedBoardProjects, selectedQuarter],
  )

  const portfolioSummary = useMemo(
    () => buildPortfolioSummary(quarterProjects.map((project) => project.raw), selectedQuarter, ALL_QUARTERS),
    [quarterProjects, selectedQuarter],
  )

  const visibleProjects = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    const filtered = quarterProjects.filter((project) => {
      const matchesQuery = !normalizedQuery
        || project.name.toLowerCase().includes(normalizedQuery)
        || project.summary.toLowerCase().includes(normalizedQuery)
      const matchesStatus = statuses.length === 0 || statuses.includes(project.status)
      const matchesDesigner = matchesNameFilter(project.rawPeople.designers, designers)
      const matchesPm = matchesNameFilter(project.rawPeople.productManagers, pms)
      const matchesDevLead = matchesNameFilter(project.rawPeople.devLeads, devLeads)
      const matchesUxRating = uxRatings.length === 0 || uxRatings.includes(uxRatingBucket(project))
      const matchesPortfolioDrillDown = !portfolioDrillDown
        || portfolioSummary.drillDownProjectIds[portfolioDrillDown].has(project.id)
      return matchesQuery
        && matchesStatus
        && matchesDesigner
        && matchesPm
        && matchesDevLead
        && matchesUxRating
        && matchesPortfolioDrillDown
    })

    const planning = (project: BoardProject) => resolvePlanningQuarter(project.raw.quarters, selectedQuarter, ALL_QUARTERS, currentQuarterLabel)
    if (view === 'table') {
      return filtered.sort((first, second) => {
        const numericValue = (project: BoardProject): number | null => {
          if (!sortColumn) return planning(project)?.sortOrder ?? null
          if (sortColumn === 'estimate' || sortColumn === 'size') return planning(project)?.estimateDays ?? null
          if (sortColumn === 'priority') {
            const priority = planning(project)?.priority
            return priority ? Number(priority.slice(1)) : null
          }
          if (sortColumn === 'uxRating') {
            const risk = project.latestAssessment?.riskLevel
            return risk ? ['none', 'low', 'medium', 'high', 'critical'].indexOf(risk) : null
          }
          return null
        }
        let comparison: number
        if (!sortColumn || ['priority', 'size', 'estimate', 'uxRating'].includes(sortColumn)) {
          const a = numericValue(first), b = numericValue(second)
          // Missing planning/assessment data stays last in either direction.
          if (a === null && b !== null) return 1
          if (b === null && a !== null) return -1
          comparison = (a ?? 0) - (b ?? 0)
        } else {
          comparison = getSortValue(first, sortColumn).toLowerCase().localeCompare(getSortValue(second, sortColumn).toLowerCase())
        }
        return (sortColumn && sortDirection === 'desc' ? -comparison : comparison) || first.name.localeCompare(second.name)
      })
    }

    return filtered.sort((first, second) => {
      const statusComparison = (statusRank.get(first.status) ?? domainStatusOrder.length)
        - (statusRank.get(second.status) ?? domainStatusOrder.length)
      return statusComparison || first.name.localeCompare(second.name)
    })
  }, [designers, devLeads, pms, portfolioDrillDown, portfolioSummary, query, quarterProjects, sortColumn, sortDirection, statuses, uxRatings, view, selectedQuarter, currentQuarterLabel])

  const selectPortfolioDrillDown = (drillDown: PortfolioDrillDown) => {
    setPortfolioDrillDown((current) => current === drillDown ? undefined : drillDown)
  }

  const selectSummaryStatus = (status: string) => {
    setPortfolioDrillDown(undefined)
    setStatuses([status])
  }

  const selectUxHealth = (bucket: UxHealthBucket) => {
    const risks = uxHealthBuckets.find((entry) => entry.bucket === bucket)?.risks ?? []
    setPortfolioDrillDown(undefined)
    setUxRatings((current) => current.length === risks.length && risks.every((risk) => current.includes(risk)) ? [] : risks)
  }

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection((direction) => direction === 'asc' ? 'desc' : 'asc')
    } else {
      setSortColumn(column)
      setSortDirection('asc')
    }
  }

  const openDetails = (project: BoardProject) => {
    if (detailsDirty && detailsProject?.id !== project.id && !window.confirm('Discard unsaved changes and open another project?')) return
    setDetailsDirty(false)
    setCreatedProjectId(undefined)
    setDetailsProject(project)
  }

  const handleProjectSaved = async (projectId: string, lifecycleChange?: 'archived' | 'restored') => {
    const refreshedProjects = await refresh()
    const refreshed = refreshedProjects.find(({ id }) => id === projectId)
    setCreatedProjectId(undefined)
    if (lifecycleChange) {
      setLifecycleNotice({
        id: Date.now(),
        title: lifecycleChange === 'archived' ? 'Project archived' : 'Project restored',
        description: lifecycleChange === 'archived'
          ? 'The project is no longer shown in the active Projects view.'
          : 'The project is available in the active Projects view again.',
      })
      const projectIsOutsideScope = archiveScope !== 'all'
        && refreshed?.archived !== (archiveScope === 'archived')
      if (projectIsOutsideScope) {
        setDetailsProject(undefined)
        return
      }
    }
    if (!refreshed) {
      setDetailsProject(undefined)
      return
    }
    setDetailsProject(toBoardProject(refreshed))
  }
  const handleProjectCreated = async (projectKey: string, startUxShipCheck = false) => {
    const refreshedProjects = await refresh()
    const created = refreshedProjects.find((project) => project.projectKey === projectKey)
    setCreateOpen(false)
    if (created && startUxShipCheck) {
      setDetailsProject(undefined)
      setShipCheckProject(toBoardProject(created))
    } else if (created) {
      setCreatedProjectId(created.id)
      setDetailsProject(toBoardProject(created))
    }
  }
  const handleAssessmentSaved = async (projectId: string) => {
    const refreshedProjects = await refresh()
    const refreshed = refreshedProjects.find((project) => project.id === projectId)
    if (refreshed && detailsProject?.id === projectId) setDetailsProject(toBoardProject(refreshed))
  }
  const handleAssessmentDeleted = async (projectId: string, assessmentId: string) => {
    await productRepository.deleteUxAssessment(projectId, assessmentId)
    await handleAssessmentSaved(projectId)
  }

  return (
    <>
      <BoardHeader title={designHubConfig.shell.title} subtitle={designHubConfig.shell.subtitle} quarters={availableQuarters} selectedQuarter={selectedQuarter} onSelectQuarter={setSelectedQuarter} />
      <main className={styles.wrap}>
        {loadState.status === 'loading' && (
          <div className={styles.empty} aria-live="polite">
            <Spinner size={SpinnerSizeTypes.LARGE} alignment={SpinnerAlignmentTypes.CENTER} spinning>
              Loading projects…
            </Spinner>
          </div>
        )}

        {loadState.status === 'error' && (
          <Alert
            bannerType={AlertTypes.ERROR}
            title="Couldn't load projects from the database"
            description={loadState.message}
            actions={(
              <Button buttonType={ButtonType.SECONDARY} type="button" onClick={retry}>
                Retry
              </Button>
            )}
          />
        )}

        {loadState.status === 'ready' && (
          <>
            <PortfolioSummary
              summary={portfolioSummary}
              selectedQuarter={selectedQuarter}
              allQuartersValue={ALL_QUARTERS}
              scopeLabel={archiveScope === 'active' ? 'Active projects' : archiveScope === 'archived' ? 'Archived projects' : 'All projects, including archived'}
              showQuarterProgress={archiveScope === 'active'}
              showQuarterPlanning={archiveScope === 'active'}
              activeDrillDown={portfolioDrillDown}
              onDrillDown={selectPortfolioDrillDown}
              onStatusSelect={selectSummaryStatus}
              onUxHealthSelect={selectUxHealth}
            />
            {archiveScope === 'active' && designHubConfig.features.capacity && (
              <CapacityWorkload repository={productRepository} projects={allBoardProjects.map((project) => project.raw)} quarters={availableQuarters} selectedQuarter={selectedQuarter} allQuartersValue={ALL_QUARTERS} />
            )}
            <ProjectToolbar
              projects={quarterProjects}
              query={query}
              statuses={statuses}
              designers={designers}
              pms={pms}
              devLeads={devLeads}
              uxRatings={uxRatings}
              portfolioDrillDown={portfolioDrillDown}
              archiveScope={archiveScope}
              view={view}
              resultCount={visibleProjects.length}
              onQueryChange={setQuery}
              onStatusesChange={setStatuses}
              onDesignersChange={setDesigners}
              onPmsChange={setPms}
              onDevLeadsChange={setDevLeads}
              onUxRatingsChange={setUxRatings}
              onPortfolioDrillDownChange={setPortfolioDrillDown}
              onArchiveScopeChange={setArchiveScope}
              onViewChange={setView}
              onAddProject={() => setCreateOpen(true)}
            />
            {visibleProjects.length === 0 ? (
              <p className={styles.empty} aria-live="polite">
                {quarterProjects.length === 0
                  ? allBoardProjects.length === 0
                    ? 'No projects yet. Add a project to start planning.'
                    : archiveScope === 'archived'
                    ? 'No archived projects match this quarter.'
                    : selectedQuarter === ALL_QUARTERS
                      ? 'No projects yet. Add a project to start planning.'
                      : `No projects have a ${selectedQuarter} relationship yet.`
                  : 'No projects match. Try clearing the search or filters.'}
              </p>
            ) : view === 'cards' ? (
              <section className={styles.grid} aria-label="Projects" aria-live="polite">
                {visibleProjects.map((project) => (
                  <ProjectCard
                    project={project}
                    pageSelectedQuarter={selectedQuarter}
                    allQuartersValue={ALL_QUARTERS}
                    currentQuarterLabel={currentQuarterLabel}
                    onOpenShipCheck={setSelectedProject}
                    onRunUxShipCheck={runUxShipCheck}
                    onOpenDetails={openDetails}
                    key={project.id}
                  />
                ))}
              </section>
            ) : (
              <ProjectTable
                projects={visibleProjects}
                sortColumn={sortColumn}
                sortDirection={sortDirection}
                pageSelectedQuarter={selectedQuarter}
                allQuartersValue={ALL_QUARTERS}
                currentQuarterLabel={currentQuarterLabel}
                onSort={handleSort}
                onOpenShipCheck={setSelectedProject}
                onRunUxShipCheck={runUxShipCheck}
                onOpenDetails={openDetails}
              />
            )}
          </>
        )}
      </main>
      <ShipCheckModal project={selectedProject} onClose={closeShipCheck} onRunNewAssessment={runUxShipCheck} />
      <UxShipCheckModal key={shipCheckProject?.id} project={shipCheckProject} onClose={() => setShipCheckProject(undefined)} onSaved={handleAssessmentSaved} />
      <ProjectDrawer
        project={detailsProject}
        createOpen={createOpen}
        pageSelectedQuarter={selectedQuarter}
        allQuartersValue={ALL_QUARTERS}
        currentQuarterLabel={currentQuarterLabel}
        onClose={createOpen ? closeCreate : closeDetails}
        onSaved={handleProjectSaved}
        onCreated={handleProjectCreated}
        onDirtyChange={setDetailsDirty}
        createdNotice={detailsProject?.id === createdProjectId}
        onRunUxShipCheck={runUxShipCheck}
        onDeleteUxAssessment={handleAssessmentDeleted}
      />
      <ToasterContainer
        notifications={lifecycleNotice ? [{ ...lifecycleNotice, type: 'success', autoDismissal: true }] : []}
        hideNotification={() => setLifecycleNotice(undefined)}
      />
    </>
  )
}
