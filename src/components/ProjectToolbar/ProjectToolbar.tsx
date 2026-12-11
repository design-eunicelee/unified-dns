import { useMemo, useState } from 'react'
import {
  Badge,
  Button,
  ButtonDropDown,
  ButtonType,
  Checkbox,
  FormFieldSize,
  Icon,
  Input,
  InputType,
  Pills,
  Radio,
  Segmented,
  Typography,
} from '@digicert/dcone-common-ui'
import type { ButtonDropDownMenuProps } from '@digicert/dcone-common-ui'
import {
  faFilter,
  faGrid2,
  faMagnifyingGlass,
  faTable,
} from '@fortawesome/pro-regular-svg-icons'
import type { UxRiskLevel } from '../../domain/project.ts'
import type { PortfolioDrillDown } from '../../pages/ProjectBoardPage/portfolioSummary.ts'
import {
  domainStatusLabels,
  domainStatusOrder,
  getUniqueNames,
  matchesNameFilter,
  NOT_ASSIGNED,
  uxRatingFilterOrder,
  uxRatingBucket,
  uxRatingLabel,
} from '../../pages/ProjectBoardPage/boardProject.ts'
import type { BoardProject } from '../../pages/ProjectBoardPage/boardProject.ts'
import styles from '../../styles/board.module.scss'

export type ViewMode = 'cards' | 'table'
export type ArchiveScope = 'active' | 'all' | 'archived'

interface ProjectToolbarProps {
  projects: BoardProject[]
  query: string
  statuses: string[]
  designers: string[]
  pms: string[]
  devLeads: string[]
  uxRatings: Array<UxRiskLevel | 'not_assessed'>
  portfolioDrillDown?: PortfolioDrillDown
  archiveScope: ArchiveScope
  view: ViewMode
  resultCount: number
  onQueryChange: (query: string) => void
  onStatusesChange: (statuses: string[]) => void
  onDesignersChange: (designers: string[]) => void
  onPmsChange: (pms: string[]) => void
  onDevLeadsChange: (devLeads: string[]) => void
  onUxRatingsChange: (uxRatings: Array<UxRiskLevel | 'not_assessed'>) => void
  onPortfolioDrillDownChange: (drillDown: PortfolioDrillDown | undefined) => void
  onArchiveScopeChange: (scope: ArchiveScope) => void
  onViewChange: (view: ViewMode) => void
  onAddProject: () => void
}

type FilterCategory = 'show' | 'status' | 'ux-rating' | 'designer' | 'pm' | 'dev-lead'

const filterCategoryLabels: Record<FilterCategory, string> = {
  show: 'Show',
  status: 'Status',
  'ux-rating': 'UX Rating',
  designer: 'Designer',
  pm: 'PM',
  'dev-lead': 'Dev Lead',
}

const filterCategoryOrder = Object.keys(filterCategoryLabels) as FilterCategory[]

function toggleValue<T>(value: T, selectedValues: T[], onChange: (values: T[]) => void) {
  onChange(
    selectedValues.includes(value)
      ? selectedValues.filter((selectedValue) => selectedValue !== value)
      : [...selectedValues, value],
  )
}

export function ProjectToolbar(props: ProjectToolbarProps) {
  const [filterOpen, setFilterOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState<FilterCategory>()

  const designerOptions = useMemo(
    () => [NOT_ASSIGNED, ...getUniqueNames(props.projects.map((project) => project.rawPeople.designers))],
    [props.projects],
  )
  const pmOptions = useMemo(
    () => [NOT_ASSIGNED, ...getUniqueNames(props.projects.map((project) => project.rawPeople.productManagers))],
    [props.projects],
  )
  const devLeadOptions = useMemo(
    () => [NOT_ASSIGNED, ...getUniqueNames(props.projects.map((project) => project.rawPeople.devLeads))],
    [props.projects],
  )

  const checkboxItem = (
    key: string,
    label: string,
    selected: boolean,
    onToggle: () => void,
  ) => ({
    key,
    label: (
      <Checkbox
        checked={selected}
        label={label}
        onChange={onToggle}
        onClick={(event) => event.stopPropagation()}
      />
    ),
    onClick: onToggle,
  })

  const archiveScopeItem = (scope: ArchiveScope, label: string) => ({
    key: `show-${scope}`,
    label: (
      <Radio
        checked={props.archiveScope === scope}
        label={label}
        value={scope}
        onChange={() => props.onArchiveScopeChange(scope)}
        onClick={(event) => event.stopPropagation()}
      />
    ),
    onClick: () => props.onArchiveScopeChange(scope),
  })

  const categoryItems = {
    show: [
      archiveScopeItem('active', 'Active'),
      archiveScopeItem('all', 'All'),
      archiveScopeItem('archived', 'Archived'),
    ],
    status: domainStatusOrder.map((status) => checkboxItem(
        `status-${status}`,
        `${domainStatusLabels[status]} (${props.projects.filter((project) => project.status === status).length})`,
        props.statuses.includes(status),
        () => toggleValue(status, props.statuses, props.onStatusesChange),
      )),
    'ux-rating': uxRatingFilterOrder.map((rating) => checkboxItem(
        `ux-rating-${rating}`,
        `${uxRatingLabel(rating)} (${props.projects.filter((project) => uxRatingBucket(project) === rating).length})`,
        props.uxRatings.includes(rating),
        () => toggleValue(rating, props.uxRatings, props.onUxRatingsChange),
      )),
    designer: designerOptions.map((designer) => checkboxItem(
        `designer-${designer}`,
        `${designer} (${props.projects.filter((project) => matchesNameFilter(project.rawPeople.designers, [designer])).length})`,
        props.designers.includes(designer),
        () => toggleValue(designer, props.designers, props.onDesignersChange),
      )),
    pm: pmOptions.map((pm) => checkboxItem(
        `pm-${pm}`,
        `${pm} (${props.projects.filter((project) => matchesNameFilter(project.rawPeople.productManagers, [pm])).length})`,
        props.pms.includes(pm),
        () => toggleValue(pm, props.pms, props.onPmsChange),
      )),
    'dev-lead': devLeadOptions.map((devLead) => checkboxItem(
        `dev-lead-${devLead}`,
        `${devLead} (${props.projects.filter((project) => matchesNameFilter(project.rawPeople.devLeads, [devLead])).length})`,
        props.devLeads.includes(devLead),
        () => toggleValue(devLead, props.devLeads, props.onDevLeadsChange),
      )),
  }

  const filterItems: NonNullable<ButtonDropDownMenuProps['items']> = activeCategory
    ? [
        {
          key: 'back',
          label: <span className={styles.filterBack}>‹ {filterCategoryLabels[activeCategory]}</span>,
          onClick: () => setActiveCategory(undefined),
        },
        { type: 'divider' },
        ...categoryItems[activeCategory],
      ]
    : filterCategoryOrder.map((category) => ({
        key: category,
        label: (
          <span className={styles.filterCategoryLabel}>
            <span>{filterCategoryLabels[category]}</span>
            <span aria-hidden="true">›</span>
          </span>
        ),
        onClick: () => setActiveCategory(category),
      }))

  const drillDownLabels: Record<PortfolioDrillDown, string> = {
    blocked: 'Blocked projects',
    not_assessed: 'UX not assessed',
    ux_not_required: 'UX review not required',
    missing_estimate: 'Missing estimate',
    missing_priority: 'Missing priority',
    missing_designer: 'Missing designer',
    missing_pm: 'Missing PM',
    attention: 'Needs attention',
    priority_p0: 'Priority = P0',
    priority_p1: 'Priority = P1',
    priority_p2: 'Priority = P2',
    priority_p3: 'Priority = P3',
    size_xs: 'Size = XS',
    size_s: 'Size = S',
    size_m: 'Size = M',
    size_l: 'Size = L',
    size_xl: 'Size = XL',
  }
  const appliedFilterItems = [
    ...props.statuses.map((status) => ({ label: `Status = ${domainStatusLabels[status]}` })),
    ...props.designers.map((designer) => ({ label: `Designer = ${designer}` })),
    ...props.pms.map((pm) => ({ label: `PM = ${pm}` })),
    ...props.devLeads.map((devLead) => ({ label: `Dev Lead = ${devLead}` })),
    ...props.uxRatings.map((rating) => ({ label: `UX Rating = ${uxRatingLabel(rating)}` })),
    ...(props.portfolioDrillDown ? [{ label: drillDownLabels[props.portfolioDrillDown] }] : []),
  ]
  const activeFilterCount = appliedFilterItems.length

  const handleAppliedFilterDismiss = (remainingItems: Array<{ label: React.ReactNode }>) => {
    const remainingLabels = new Set(remainingItems.map((item) => item.label))
    props.onStatusesChange(
      props.statuses.filter((status) => remainingLabels.has(`Status = ${domainStatusLabels[status]}`)),
    )
    props.onDesignersChange(
      props.designers.filter((designer) => remainingLabels.has(`Designer = ${designer}`)),
    )
    props.onPmsChange(
      props.pms.filter((pm) => remainingLabels.has(`PM = ${pm}`)),
    )
    props.onDevLeadsChange(
      props.devLeads.filter((devLead) => remainingLabels.has(`Dev Lead = ${devLead}`)),
    )
    props.onUxRatingsChange(
      props.uxRatings.filter((rating) => remainingLabels.has(`UX Rating = ${uxRatingLabel(rating)}`)),
    )
    if (props.portfolioDrillDown && !remainingLabels.has(drillDownLabels[props.portfolioDrillDown])) {
      props.onPortfolioDrillDownChange(undefined)
    }
  }

  const clearAllFilters = () => {
    props.onStatusesChange([])
    props.onDesignersChange([])
    props.onPmsChange([])
    props.onDevLeadsChange([])
    props.onUxRatingsChange([])
    props.onPortfolioDrillDownChange(undefined)
  }

  return (
    <section className={styles.toolbarArea} aria-label="Project controls">
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <div className={styles.filterControl}>
            <ButtonDropDown
              label={(
                <span className={styles.filterLabel}>
                  Filter
                  {activeFilterCount > 0 && (
                    <Badge count={activeFilterCount} type="clear" />
                  )}
                </span>
              )}
              ariaLabel={`Filter projects${activeFilterCount ? `, ${activeFilterCount} active` : ''}`}
              icon={<Icon icon={faFilter} aria-hidden="true" />}
              items={filterItems}
              open={filterOpen}
              onOpenChange={(open, info) => {
                if (info.source !== 'menu') {
                  setFilterOpen(open)
                  if (!open) setActiveCategory(undefined)
                }
              }}
              overlayClassName={styles.filterMenu}
              type="primary"
              placement="bottomLeft"
            />
          </div>
          <div className={styles.toolbarSearch}>
            <Icon icon={faMagnifyingGlass} className={styles.searchIcon} aria-hidden="true" />
            <Input
              aria-label="Search projects"
              name="project-search"
              type={InputType.SEARCH}
              size={FormFieldSize.L}
              value={props.query}
              onChange={(event) => props.onQueryChange(event.target.value)}
              placeholder="Search by project name or summary"
            />
          </div>
        </div>
        <Button buttonType={ButtonType.PRIMARY} type="button" onClick={props.onAddProject}>
          + Add project
        </Button>
        <div className={styles.viewControl} role="group" aria-label="Project view">
          <Segmented
            value={props.view}
            onChange={(view) => props.onViewChange(view as ViewMode)}
            options={[
              {
                value: 'cards',
                label: <span className={styles.srOnly}>Card view</span>,
                icon: <Icon icon={faGrid2} aria-hidden="true" />,
                showToolTip: true,
                toolTipMessage: 'Card view',
              },
              {
                value: 'table',
                label: <span className={styles.srOnly}>Table view</span>,
                icon: <Icon icon={faTable} aria-hidden="true" />,
                showToolTip: true,
                toolTipMessage: 'Table view',
              },
            ]}
          />
          <span className={styles.srOnly} aria-live="polite">
            {props.view === 'cards' ? 'Card view selected' : 'Table view selected'}
          </span>
        </div>
      </div>
      {activeFilterCount > 0 && (
        <div className={styles.appliedFilters}>
          <div className={styles.appliedFiltersHeader}>
            <div className={styles.appliedFiltersTitle}>
              <Typography variant="text" textType="default" textSize="large" weight="medium">
                Applied filters
              </Typography>
              <Badge count={activeFilterCount} type="generic" />
            </div>
            <Typography variant="text" textType="default" textSize="large" color="subtext">
              <span aria-live="polite">
                {props.resultCount} {props.resultCount === 1 ? 'result' : 'results'}
              </span>
            </Typography>
          </div>
          <div className={styles.appliedFiltersBody}>
            <div className={styles.appliedFilterTags}>
              <Pills
                key={appliedFilterItems.map((item) => item.label).join('|')}
                items={appliedFilterItems}
                dismissible
                onDismiss={handleAppliedFilterDismiss}
              />
            </div>
            <Button
              buttonType={ButtonType.BORDERLESS}
              size="x-small"
              type="button"
              onClick={clearAllFilters}
            >
              Clear all
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}
