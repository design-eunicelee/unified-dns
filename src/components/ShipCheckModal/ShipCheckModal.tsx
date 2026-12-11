import { useEffect, useRef } from "react";
import { Button, ButtonType } from "@digicert/dcone-common-ui";
import type { BoardProject } from "../../pages/ProjectBoardPage/boardProject.ts";
import { UxHealthPresentation } from "../../features/uxShipCheck/UxHealthPresentation.tsx";
import styles from "../../styles/board.module.scss";

interface ShipCheckModalProps {
  project?: BoardProject;
  onClose: () => void;
  onRunNewAssessment: (project: BoardProject) => void;
}

export function ShipCheckModal({
  project,
  onClose,
  onRunNewAssessment,
}: ShipCheckModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab") {
        event.preventDefault();
        closeButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [project, onClose]);

  // Projects with no assessment never open a (fake) modal — see ProjectCard/
  // ProjectTable, whose "Not assessed" footer is not clickable.
  if (!project?.latestAssessment) return null;

  const assessment = project.latestAssessment;

  return (
    <div
      className={styles.modalOverlay}
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        className={`${styles.modal} ${styles.shipModal}`}
        role="dialog"
        aria-modal="true"
        aria-label={`UX Health details for ${project.name}`}
      >
        <button
          ref={closeButtonRef}
          className={styles.shipModalClose}
          type="button"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>
        <div className={styles.shipModalBody}>
          <UxHealthPresentation
            assessment={assessment}
            context={`${project.name}`}
            hero
            bordered={false}
          />
          {project.uxRequired && (
            <div className={styles.modalAction}>
              <Button
                type="button"
                buttonType={ButtonType.SECONDARY}
                onClick={() => onRunNewAssessment(project)}
              >
                Run new assessment
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
