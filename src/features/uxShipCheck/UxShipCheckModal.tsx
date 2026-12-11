import { useState } from "react";
import { Button, ButtonType } from "@digicert/dcone-common-ui";
import type { UxRiskAccepted } from "../../domain/project.ts";
import type { BoardProject } from "../../pages/ProjectBoardPage/boardProject.ts";
import { productRepository } from "../../app/productRepository.ts";
import {
  calculateShipCheck,
  isCompleteShipCheck,
  shipCheckQuestions,
  UX_SHIP_CHECKER_VERSION,
  type ShipCheckAnswersDraft,
} from "./checker.ts";
import styles from "./UxShipCheckModal.module.scss";
import { UxHealthPresentation } from "./UxHealthPresentation.tsx";

interface Props {
  project?: BoardProject;
  onClose: () => void;
  onSaved: (projectId: string) => Promise<void>;
}
type Step = number | "record" | "result";

export function UxShipCheckModal({ project, onClose, onSaved }: Props) {
  const [step, setStep] = useState<Step>(0);
  const [answers, setAnswers] = useState<ShipCheckAnswersDraft>({});
  const [notes, setNotes] = useState("");
  const [riskAccepted, setRiskAccepted] = useState<UxRiskAccepted | null>(null);
  const [acceptedByName, setAcceptedByName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  if (!project) return null;
  const dirty =
    Object.keys(answers).length > 0 ||
    notes.length > 0 ||
    riskAccepted !== null ||
    acceptedByName.length > 0;
  const requestClose = () => {
    if (!dirty || window.confirm("Discard this unfinished UX Ship Check?"))
      onClose();
  };
  const result = isCompleteShipCheck(answers)
    ? calculateShipCheck(answers)
    : null;
  const question = typeof step === "number" ? shipCheckQuestions[step] : null;
  const questionIndex = typeof step === "number" ? step : 0;
  const needsOwner =
    result?.riskLevel === "high" || result?.riskLevel === "critical";
  const next = () =>
    setStep(
      typeof step === "number" && step < shipCheckQuestions.length - 1
        ? step + 1
        : "record",
    );
  const back = () =>
    setStep(
      step === "record"
        ? shipCheckQuestions.length - 1
        : step === "result"
          ? "record"
          : Math.max(0, (step as number) - 1),
    );
  const save = async () => {
    if (!result || !isCompleteShipCheck(answers)) return;
    setSaving(true);
    setSaveError("");
    try {
      await productRepository.createUxAssessment(project.id, {
        checkerVersion: UX_SHIP_CHECKER_VERSION,
        answers,
        score: result.score,
        riskLevel: result.riskLevel,
        summary: result.why,
        reasons: notes.trim()
          ? notes
              .split("\n")
              .map((line) => line.replace(/^[-•]\s*/, "").trim())
              .filter(Boolean)
          : [],
        riskAccepted,
        acceptedByName:
          riskAccepted === "yes" ? acceptedByName.trim() || null : null,
      });
      await onSaved(project.id);
      onClose();
    } catch {
      setSaveError(
        "We couldn't save this UX Ship Check. Your answers are still here, so you can try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className={styles.overlay}
      role="presentation"
      onMouseDown={(event) =>
        event.target === event.currentTarget && requestClose()
      }
    >
      <section
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ux-ship-check-title"
      >
        <header className={styles.header}>
          <div>
            <p>UX Ship Check</p>
            <h2 id="ux-ship-check-title">{project.name}</h2>
          </div>
          <button
            type="button"
            className={styles.close}
            onClick={requestClose}
            aria-label="Close UX Ship Check"
          >
            ×
          </button>
        </header>
        <div className={styles.progress}>
          <span
            style={{
              width: `${typeof step === "number" ? ((step + 1) / (shipCheckQuestions.length + 2)) * 100 : step === "record" ? 90 : 100}%`,
            }}
          />
        </div>
        <div className={styles.body}>
          {question && (
            <>
              <p className={styles.eyebrow}>
                {question.label} · {questionIndex + 1} of{" "}
                {shipCheckQuestions.length}
              </p>
              <h3>{question.question}</h3>
              {question.detail && (
                <p className={styles.detail}>{question.detail}</p>
              )}
              <div className={styles.options}>
                {question.options.map((option) => (
                  <label
                    className={
                      answers[question.key] === option.value
                        ? styles.selected
                        : ""
                    }
                    key={String(option.value)}
                  >
                    <input
                      type="radio"
                      name={question.key}
                      checked={answers[question.key] === option.value}
                      onChange={() =>
                        setAnswers({ ...answers, [question.key]: option.value })
                      }
                    />
                    {option.label}
                  </label>
                ))}
              </div>
              <footer>
                <Button
                  buttonType={ButtonType.SECONDARY}
                  type="button"
                  onClick={back}
                  disabled={questionIndex === 0}
                >
                  Back
                </Button>
                <Button
                  buttonType={ButtonType.PRIMARY}
                  type="button"
                  onClick={next}
                  disabled={answers[question.key] === undefined}
                >
                  Next
                </Button>
              </footer>
            </>
          )}
          {step === "record" && (
            <>
              <p className={styles.eyebrow}>The record</p>
              <h3>What drove your answers?</h3>
              <p className={styles.detail}>
                List specific issues, tradeoffs, or what you would fix with more
                time. This is the context people read after the color.
              </p>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder={
                  "- No empty state on first load\n- Error text shows raw system messages"
                }
              />
              <footer>
                <Button
                  buttonType={ButtonType.SECONDARY}
                  type="button"
                  onClick={back}
                >
                  Back
                </Button>
                <Button
                  buttonType={ButtonType.PRIMARY}
                  type="button"
                  onClick={() => setStep("result")}
                >
                  Review result
                </Button>
              </footer>
            </>
          )}
          {step === "result" && result && (
            <>
              <p className={styles.eyebrow}>Review result</p>
              <UxHealthPresentation
                hero
                assessment={{
                  riskLevel: result.riskLevel,
                  score: result.score,
                  summary: result.why,
                  reasons: notes.trim()
                    ? notes
                        .split("\n")
                        .map((line) => line.replace(/^[-•]\s*/, "").trim())
                        .filter(Boolean)
                    : [],
                }}
              />
              {needsOwner && (
                <fieldset className={styles.acceptance}>
                  <legend>Risk acceptance</legend>
                  <p>
                    A named PM or engineering lead should accept high or
                    critical risk before shipping.
                  </p>
                  {(["yes", "no", "unknown"] as const).map((value) => (
                    <label key={value}>
                      <input
                        type="radio"
                        name="acceptance"
                        checked={riskAccepted === value}
                        onChange={() => setRiskAccepted(value)}
                      />
                      {value === "yes"
                        ? "Yes"
                        : value === "no"
                          ? "No"
                          : "Unknown"}
                    </label>
                  ))}
                  {riskAccepted === "yes" && (
                    <input
                      value={acceptedByName}
                      onChange={(event) =>
                        setAcceptedByName(event.target.value)
                      }
                      placeholder="Name of PM or engineering lead"
                      aria-label="Risk accepted by"
                    />
                  )}
                </fieldset>
              )}
              {saveError && (
                <p className={styles.error} role="alert">
                  {saveError}
                </p>
              )}
              <footer>
                <Button
                  buttonType={ButtonType.SECONDARY}
                  type="button"
                  onClick={back}
                  disabled={saving}
                >
                  Back to answers
                </Button>
                <Button
                  buttonType={ButtonType.PRIMARY}
                  type="button"
                  onClick={save}
                  loading={saving}
                >
                  Save assessment
                </Button>
              </footer>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
