import {
  Icon,
  Tag,
  TagType,
  Tooltip,
  Typography,
} from "@digicert/dcone-common-ui";
import { faChevronRight } from "@fortawesome/pro-regular-svg-icons";
import type { BoardProject } from "../../pages/ProjectBoardPage/boardProject.ts";
import {
  blockedStyle,
  noUxRequiredStyle,
  riskLevelStyles,
} from "../../pages/ProjectBoardPage/boardProject.ts";
import {
  formatSize,
  resolvePlanningQuarter,
} from "../../pages/ProjectBoardPage/quarterContext.ts";
import { LinkList } from "../LinkList/LinkList";
import { Person } from "../Person/Person";
import { StatusBadge } from "../StatusBadge/StatusBadge";
import styles from "../../styles/board.module.scss";

interface ProjectCardProps {
  project: BoardProject;
  pageSelectedQuarter: string;
  allQuartersValue: string;
  currentQuarterLabel?: string;
  onOpenShipCheck: (project: BoardProject) => void;
  onRunUxShipCheck: (project: BoardProject) => void;
  onOpenDetails: (project: BoardProject) => void;
}

const isPlaceholder = (value: string) =>
  value.startsWith("Content needs added");

const prototypeDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const formatPrototypeDate = (prototypeUpdatedAt: string) =>
  prototypeDateFormatter.format(new Date(`${prototypeUpdatedAt}T00:00:00Z`));

export function ProjectCard({
  project,
  pageSelectedQuarter,
  allQuartersValue,
  currentQuarterLabel,
  onOpenShipCheck,
  onRunUxShipCheck,
  onOpenDetails,
}: ProjectCardProps) {
  const titleWords = project.name.trim().split(/\s+/);
  const titlePrefix = titleWords.slice(0, -1).join(" ");
  const titleEnd = titleWords.at(-1) ?? project.name;
  const ux = project.latestAssessment
    ? riskLevelStyles[project.latestAssessment.riskLevel]
    : undefined;
  const isAllQuarters = pageSelectedQuarter === allQuartersValue;
  const planningQuarter = resolvePlanningQuarter(
    project.raw.quarters,
    pageSelectedQuarter,
    allQuartersValue,
    currentQuarterLabel,
  );
  const planningLine =
    planningQuarter &&
    [
      planningQuarter.priority,
      formatSize(planningQuarter.size),
      planningQuarter.estimateDays != null
        ? `${planningQuarter.estimateDays} days`
        : null,
    ]
      .filter((part): part is string => Boolean(part && part !== "—"))
      .join(" · ");

  return (
    <article
      className={`${styles.card} ${project.status === "parked" ? styles.parked : ""}`}
    >
      <div className={styles.cardBody}>
        <div className={styles.cardTop}>
          <h2 className={styles.cardTitleRow}>
            <Tooltip title="View project details">
              <button
                type="button"
                className={styles.cardTitleButton}
                onClick={() => onOpenDetails(project)}
                aria-label={`Open details for ${project.name}`}
              >
                {titlePrefix && `${titlePrefix} `}
                <span className={styles.titleEnd}>
                  {titleEnd}
                  {/* <span className={styles.detailsIconInline} aria-hidden="true"> */}
                  <Icon
                    icon={faChevronRight}
                    size="xs"
                    className={styles.detailsIconButton}
                    style={{ marginLeft: 4, marginTop: 0 }}
                  />
                  {/* </span> */}
                </span>
              </button>
            </Tooltip>
          </h2>
          <div
            style={{ display: "flex", flexWrap: "wrap", gap: 8, flexShrink: 0 }}
          >
            <StatusBadge
              label={project.statusLabel}
              foreground={project.statusStyle.foreground}
              background={project.statusStyle.background}
              locked={project.statusStyle.locked}
              muted={project.status === "parked"}
            />
            {project.raw.archived && (
              <Tag type={TagType.GENERIC}>Archived</Tag>
            )}
            {project.isBlocked && (
              <StatusBadge
                label="Blocked"
                foreground={blockedStyle.foreground}
                background={blockedStyle.background}
              />
            )}
            {!project.uxRequired && (
              <StatusBadge
                label="No UX Required"
                foreground={noUxRequiredStyle.foreground}
                background={noUxRequiredStyle.background}
              />
            )}
          </div>
        </div>
        <div className={styles.cardSection}>
          <Typography
            variant="text"
            textType="default"
            textSize="small"
            weight="bold"
            color="subtext"
            className={styles.sectionLabel}
          >
            Summary
          </Typography>
          <Typography
            variant="text"
            textType="default"
            textSize="default"
            className={`${styles.sectionText} ${isPlaceholder(project.summary) ? styles.placeholder : ""}`}
          >
            {project.summary || "No summary recorded."}
          </Typography>
        </div>
        {project.isBlocked && project.blockerNote?.trim() && (
          <div className={styles.alert} role="note">
            <span aria-hidden="true">⚠</span>
            {project.blockerNote}
          </div>
        )}
        <div className={styles.cardSection}>
          <Typography
            variant="text"
            textType="default"
            textSize="small"
            weight="bold"
            color="subtext"
            className={styles.sectionLabel}
          >
            Goal
          </Typography>
          <Typography
            variant="text"
            textType="default"
            textSize="default"
            className={`${styles.sectionText} ${isPlaceholder(project.goal) ? styles.placeholder : ""}`}
          >
            {project.goal || "No goal recorded."}
          </Typography>
        </div>
        {(planningLine || (isAllQuarters && project.quarters.length > 0)) && (
          <div className={styles.planningRow}>
            {isAllQuarters && project.quarters.length > 0 && (
              <div className={styles.quarterTags}>
                {project.quarters
                  .slice()
                  .sort()
                  .map((quarter) => (
                    <Tag type={TagType.GENERIC} key={quarter}>
                      {quarter}
                    </Tag>
                  ))}
              </div>
            )}
            {planningLine && (
              <div className={styles.planningContext}>
                <span className={styles.planningLabel}>Planning</span>
                <span>
                  {isAllQuarters ? `${planningQuarter?.label} · ` : ""}
                  {planningLine}
                </span>
              </div>
            )}
          </div>
        )}
        <div className={styles.team}>
          <Person person={project.people.designer} />
          <Person person={project.people.content} />
          <Person person={project.people.pm} />
          <Person person={project.people.devLead} />
        </div>
        <div className={styles.cardLinks}>
          <Typography
            variant="text"
            textType="default"
            textSize="small"
            weight="bold"
            color="subtext"
            className={styles.sectionLabel}
          >
            Links
          </Typography>
          <LinkList links={project.links} />
        </div>
        <Typography
          variant="text"
          textType="default"
          textSize="small"
          color="subtext"
          className={styles.updatedAt}
        >
          {project.raw.prototypeUpdatedAt
            ? `Prototype updated ${formatPrototypeDate(project.raw.prototypeUpdatedAt)}`
            : "Prototype updated: Not available"}
        </Typography>
      </div>
      {ux ? (
        <button
          type="button"
          className={styles.uxFooter}
          style={{ background: ux.color }}
          onClick={() => onOpenShipCheck(project)}
          aria-label={`Open UX details for ${project.name}`}
        >
          <span>
            <small className={styles.uxLabel}>UX Rating</small>
            <strong>{ux.label}</strong>
          </span>
          <span>
            <small>
              {project.latestAssessment?.score != null &&
                `${project.latestAssessment.score} / 16`}
            </small>
            <small>ⓘ Details</small>
          </span>
        </button>
      ) : (
        project.uxRequired ? (
          <button type="button" className={`${styles.uxFooter} ${styles.uxUnset}`} onClick={() => onRunUxShipCheck(project)}>Add UX Rating</button>
        ) : <div className={`${styles.uxFooter} ${styles.uxUnset}`}>UX review not required</div>
      )}
    </article>
  );
}
