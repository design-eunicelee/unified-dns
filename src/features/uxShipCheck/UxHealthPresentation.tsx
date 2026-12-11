import type { CSSProperties, ReactNode } from "react";
import type { DomainUxAssessment, UxRiskLevel } from "../../domain/project.ts";
import {
  getUxHealthPresentation,
  reasonLines,
  riskAcceptanceLabel,
  type UxHealthDisplayData,
} from "./uxHealthModel.ts";
import styles from "./UxHealthPresentation.module.scss";

export function UxHealthSpectrum({
  riskLevel,
  compact = false,
}: {
  riskLevel: UxRiskLevel;
  compact?: boolean;
}) {
  const presentation = getUxHealthPresentation(riskLevel);
  return (
    <div
      className={`${styles.spectrum} ${compact ? styles.compactSpectrum : ""}`}
      aria-label={`${presentation.verdict} risk spectrum`}
    >
      <div className={styles.track}>
        <span className={styles.green} />
        <span className={styles.yellow} />
        <span className={styles.orange} />
        <span className={styles.red} />
        <i style={{ left: `${presentation.marker}%` }} />
      </div>
      {!compact && (
        <div className={styles.scale}>
          <span>Ship it</span>
          <span>Monitor</span>
          <span>Hold</span>
          <span>Stop</span>
        </div>
      )}
    </div>
  );
}

export function UxHealthPresentation({
  assessment,
  compact = false,
  showReasons = true,
  hero = false,
  dense = false,
  bordered = true,
  context,
  footer,
}: {
  assessment: UxHealthDisplayData | DomainUxAssessment;
  compact?: boolean;
  showReasons?: boolean;
  hero?: boolean;
  dense?: boolean;
  bordered?: boolean;
  context?: string;
  footer?: ReactNode;
}) {
  const presentation = getUxHealthPresentation(assessment.riskLevel);
  const reasons = reasonLines(assessment.reasons);
  const heavy =
    assessment.riskLevel === "high" || assessment.riskLevel === "critical";
  const assessed = assessment.assessedAt
    ? new Date(assessment.assessedAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : undefined;
  if (compact)
    return (
      <div className={styles.compact}>
        <div>
          <span
            className={styles.compactVerdict}
            style={{ color: presentation.color }}
          >
            {presentation.verdict}
          </span>
          <span>{presentation.risk}</span>
        </div>
        <strong>
          {assessment.score ?? "—"} <small>/ 16</small>
        </strong>
        <UxHealthSpectrum riskLevel={assessment.riskLevel} compact />
        {assessed && (
          <span className={styles.assessed}>Assessed {assessed}</span>
        )}
      </div>
    );
  return (
    <div
      className={`${styles.full} ${hero ? styles.hero : ""} ${dense ? styles.dense : ""} ${bordered ? styles.bordered : styles.borderless}`}
      style={{ "--ux-risk-color": presentation.color } as CSSProperties}
    >
      <div className={styles.head}>
        <div>
          {context && <span className={styles.context}>{context}</span>}
          <span className={styles.risk}>{presentation.risk}</span>
          <strong>{presentation.verdict}</strong>
          {assessed && (
            <span className={styles.assessed}>Assessed {assessed}</span>
          )}
        </div>
        <div className={styles.score}>
          {assessment.score ?? "—"} <small>/ 16</small>
        </div>
      </div>
      <UxHealthSpectrum riskLevel={assessment.riskLevel} />
      <div className={styles.copy}>
        <section className={styles.why}>
          <h4>Why</h4>
          <p style={{ fontSize: "13px" }}>
            {assessment.summary?.trim() || "No explanation recorded."}
          </p>
        </section>
        {heavy && (
          <div className={styles.warning}>
            <strong>Shipping anyway?</strong>{" "}
            {assessment.riskLevel === "critical"
              ? "This is a critical risk. A named owner — the PM or engineering lead — must accept the risk on the record before shipping."
              : "Anything orange or worse needs a named owner — the PM or engineering lead — to accept the risk on the record."}
          </div>
        )}
        {showReasons && (
          <section className={styles.reasons}>
            <h4>Reasons on record</h4>
            {reasons.length ? (
              <ul>
                {reasons.map((reason, index) => (
                  <li key={`${index}-${reason}`}>{reason}</li>
                ))}
              </ul>
            ) : (
              <p className={styles.muted}>No reasons recorded.</p>
            )}
          </section>
        )}
        {assessment.riskAccepted !== undefined && (
          <section className={styles.acceptance}>
            <h4>PM risk acceptance</h4>
            <p>
              {riskAcceptanceLabel(assessment.riskAccepted ?? null)}
              {assessment.acceptedByName
                ? ` · ${assessment.acceptedByName}`
                : ""}
              {assessment.acceptedAt
                ? ` · ${new Date(assessment.acceptedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`
                : ""}
            </p>
          </section>
        )}
      </div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </div>
  );
}

export function UxHealthEmpty({
  uxRequired,
  onRun,
  compact = false,
}: {
  uxRequired: boolean;
  onRun?: () => void;
  compact?: boolean;
}) {
  return (
    <div className={compact ? styles.compactEmpty : styles.empty}>
      <strong>{uxRequired ? "Not assessed" : "UX review not required"}</strong>
      {uxRequired && !compact && onRun && (
        <button type="button" onClick={onRun}>
          Run UX Ship Check
        </button>
      )}
    </div>
  );
}
