import { useState } from "react";
import { faAngleDown, faAngleUp } from "@fortawesome/pro-light-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type {
  PortfolioDrillDown,
  PortfolioSummary as PortfolioSummaryData,
  UxHealthBucket,
} from "../../pages/ProjectBoardPage/portfolioSummary.ts";
import styles from "../../styles/board.module.scss";

interface Props {
  summary: PortfolioSummaryData;
  selectedQuarter: string;
  allQuartersValue: string;
  scopeLabel: string;
  showQuarterProgress: boolean;
  showQuarterPlanning: boolean;
  activeDrillDown?: PortfolioDrillDown;
  onDrillDown: (value: PortfolioDrillDown) => void;
  onStatusSelect: (status: string) => void;
  onUxHealthSelect: (bucket: UxHealthBucket) => void;
}
const integer = new Intl.NumberFormat();

function Mix({
  label,
  entries,
  onSelect,
}: {
  label: string;
  entries: Array<{ label: string; count: number }>;
  onSelect: (item: string) => void;
}) {
  return (
    <div className={styles.snapshotItem}>
      <span>{label}</span>
      <p>
        {entries.map(({ label: item, count }, index) => (
          <span key={item}>
            {index > 0 && " · "}
            <button type="button" onClick={() => onSelect(item)}>
              {item} {integer.format(count)}
            </button>
          </span>
        ))}
      </p>
    </div>
  );
}

export function PortfolioSummary({
  summary,
  selectedQuarter,
  allQuartersValue,
  scopeLabel,
  showQuarterProgress,
  showQuarterPlanning,
  activeDrillDown,
  onDrillDown,
  onStatusSelect,
  onUxHealthSelect,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const specificQuarter = selectedQuarter !== allQuartersValue;
  const hasProjects = summary.projectCount > 0;
  const hasPlanning =
    showQuarterPlanning &&
    specificQuarter &&
    summary.planningGaps &&
    summary.priorityMix &&
    summary.sizeMix &&
    summary.ownership;
  const priorityMix = summary.priorityMix ?? [],
    sizeMix = summary.sizeMix ?? [],
    ownership = summary.ownership ?? { designerAssigned: 0, pmAssigned: 0 },
    gaps = summary.planningGaps ?? {
      any: 0,
      estimate: 0,
      priority: 0,
      designer: 0,
      pm: 0,
    };
  const priorityDrillDown = (value: string) =>
    value === "Not set"
      ? onDrillDown("missing_priority")
      : onDrillDown(`priority_${value.toLowerCase()}` as PortfolioDrillDown);
  const sizeDrillDown = (value: string) =>
    value === "Not estimated"
      ? onDrillDown("missing_estimate")
      : onDrillDown(`size_${value.toLowerCase()}` as PortfolioDrillDown);
  return (
    <section
      className={`${styles.portfolioSummary} ${expanded ? styles.portfolioExpanded : styles.portfolioCollapsed}`}
      aria-labelledby="portfolio-summary-title"
    >
      <div className={styles.summaryCompactHeader}>
        <div>
          <p className={styles.summaryEyebrow}>{scopeLabel}</p>
          <h2 id="portfolio-summary-title">Portfolio health</h2>
        </div>
        {showQuarterProgress && (
          <div
            className={styles.inlineProgress}
            title={
              summary.quarterProgress
                ? `${summary.quarterProgress.progressedCount} of ${summary.quarterProgress.eligibleCount} eligible projects underway`
                : "No eligible projects"
            }
          >
            <strong>
              {summary.quarterProgress
                ? `~${integer.format(summary.quarterProgress.percentage)}%`
                : "—"}{" "}
              underway
            </strong>
            <small>
              {summary.quarterProgress
                ? `${integer.format(summary.quarterProgress.progressedCount)} of ${integer.format(summary.quarterProgress.eligibleCount)} eligible`
                : "No eligible projects"}
            </small>
          </div>
        )}
        <button
          type="button"
          className={styles.detailsToggle}
          aria-expanded={expanded}
          aria-label={expanded ? "Collapse portfolio health details" : "Expand portfolio health details"}
          title={expanded ? "Collapse details" : "Expand details"}
          onClick={() => setExpanded((value) => !value)}
        >
          <FontAwesomeIcon icon={expanded ? faAngleUp : faAngleDown} aria-hidden="true" />
        </button>
      </div>
      <div className={styles.summaryMetrics}>
        <div className={styles.summaryMetric}>
          <span>Projects</span>
          <strong>{integer.format(summary.projectCount)}</strong>
        </div>
        {specificQuarter && hasProjects && (
          <div className={styles.summaryMetric}>
            <span>Estimated</span>
            <strong>{integer.format(summary.estimatedDays ?? 0)}d</strong>
            <small>
              {integer.format(summary.estimatedProjectCount ?? 0)}/
              {integer.format(summary.projectCount)} estimated
            </small>
          </div>
        )}
        <button
          className={styles.summaryMetric}
          type="button"
          aria-pressed={activeDrillDown === "blocked"}
          onClick={() => onDrillDown("blocked")}
        >
          <span>Blocked</span>
          <strong>{integer.format(summary.blockedCount)}</strong>
        </button>
        <button
          className={styles.summaryMetric}
          type="button"
          aria-pressed={activeDrillDown === "not_assessed"}
          onClick={() => onDrillDown("not_assessed")}
        >
          <span>Not assessed</span>
          <strong>{integer.format(summary.notAssessedCount)}</strong>
        </button>
      </div>
      <div className={styles.statusDistribution}>
        <div className={styles.breakdownHeading}>
          <h3>{specificQuarter ? "Quarter status" : "Portfolio status"}</h3>
        </div>
        <div
          className={styles.statusBar}
          aria-label="Project status distribution"
        >
          {summary.statusDistribution.map(({ status, label, count }) => (
            <button
              key={status}
              type="button"
              className={`${styles.statusSegment} ${styles[`status_${status}`]}`}
              style={{ flexGrow: count }}
              onClick={() => onStatusSelect(status)}
              title={`Show ${label} projects (${count})`}
            >
              <span className={styles.srOnly}>
                {label}: {count}
              </span>
            </button>
          ))}
        </div>
        <div className={styles.statusLegend}>
          {summary.statusDistribution.map(({ status, label, count }) => (
            <button
              key={status}
              type="button"
              onClick={() => onStatusSelect(status)}
            >
              <i
                className={`${styles.statusLegendMarker} ${styles[`status_${status}`]}`}
                aria-hidden="true"
              />
              {label} {integer.format(count)}
            </button>
          ))}
        </div>
      </div>
      {expanded && (
        <div className={styles.expandedDetails}>
          <div className={styles.summaryGrid}>
            {hasPlanning && (
              <div className={styles.planningSnapshot}>
                <h3>Planning snapshot</h3>
                <Mix
                  label="Priority"
                  entries={priorityMix}
                  onSelect={priorityDrillDown}
                />
                <Mix label="Size" entries={sizeMix} onSelect={sizeDrillDown} />
                <div className={styles.snapshotItem}>
                  <span>Estimate coverage</span>
                  <p>
                    {integer.format(summary.estimatedProjectCount ?? 0)} /{" "}
                    {integer.format(summary.projectCount)} projects ·{" "}
                    {integer.format(summary.estimatedDays ?? 0)} planned days
                  </p>
                </div>
                <div className={styles.snapshotItem}>
                  <span>Ownership</span>
                  <p>
                    <button
                      type="button"
                      onClick={() => onDrillDown("missing_designer")}
                    >
                      Designer {integer.format(ownership.designerAssigned)} /{" "}
                      {integer.format(summary.projectCount)}
                    </button>{" "}
                    ·{" "}
                    <button
                      type="button"
                      onClick={() => onDrillDown("missing_pm")}
                    >
                      PM {integer.format(ownership.pmAssigned)} /{" "}
                      {integer.format(summary.projectCount)}
                    </button>
                  </p>
                </div>
              </div>
            )}
            <div className={styles.summaryActions}>
              {hasPlanning && (
                <div className={styles.gapPanel}>
                  <span>Planning gaps</span>
                  <strong>
                    {integer.format(gaps.any)} projects have one or more
                    planning gaps
                  </strong>
                  {(
                    [
                      ["missing_estimate", "Missing estimate", gaps.estimate],
                      ["missing_priority", "Missing priority", gaps.priority],
                      ["missing_designer", "Missing designer", gaps.designer],
                      ["missing_pm", "Missing PM", gaps.pm],
                    ] as const
                  ).map(([kind, label, count]) => (
                    <button
                      key={kind}
                      type="button"
                      aria-pressed={activeDrillDown === kind}
                      onClick={() => onDrillDown(kind)}
                    >
                      {label} <b>{integer.format(count)}</b>
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => onDrillDown("attention")}
                aria-pressed={activeDrillDown === "attention"}
              >
                <span>Needs attention</span>
                <strong>
                  {summary.attentionProjectCount === 0
                    ? "No active attention items"
                    : `${integer.format(summary.attentionProjectCount)} projects need attention`}
                </strong>
              </button>
            </div>
          </div>
          <section
            className={styles.uxHealth}
            aria-label="Latest UX assessment health distribution"
          >
            <div className={styles.breakdownHeading}>
              <h3>UX health</h3>
              <span>Latest assessment only</span>
            </div>
            <div className={styles.uxHealthBar}>
              {summary.uxHealthDistribution.map(
                ({ bucket, label, count, color }) =>
                  count > 0 && (
                    <button
                      key={bucket}
                      type="button"
                      style={{ flexGrow: count, background: color }}
                      onClick={() => onUxHealthSelect(bucket)}
                    >
                      <span className={styles.srOnly}>
                        {label}: {count}
                      </span>
                    </button>
                  ),
              )}
              {summary.notAssessedCount > 0 && (
                <button
                  className={styles.notAssessedSegment}
                  type="button"
                  style={{ flexGrow: summary.notAssessedCount }}
                  onClick={() => onDrillDown("not_assessed")}
                >
                  <span className={styles.srOnly}>
                    Not assessed: {summary.notAssessedCount}
                  </span>
                </button>
              )}
            </div>
            <div className={styles.uxLegend}>
              {summary.uxHealthDistribution.map(
                ({ bucket, label, count, color }) => (
                  <button
                    key={bucket}
                    type="button"
                    onClick={() => onUxHealthSelect(bucket)}
                  >
                    <i style={{ background: color }} />
                    {label} {integer.format(count)}
                  </button>
                ),
              )}
              <button type="button" onClick={() => onDrillDown("not_assessed")}>
                <i className={styles.notAssessedMarker} />
                Not assessed {integer.format(summary.notAssessedCount)}
              </button>
              {summary.uxNotRequiredCount > 0 && (
                <button
                  type="button"
                  onClick={() => onDrillDown("ux_not_required")}
                >
                  <i className={styles.notRequiredMarker} />
                  UX review not required{" "}
                  {integer.format(summary.uxNotRequiredCount)}
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
