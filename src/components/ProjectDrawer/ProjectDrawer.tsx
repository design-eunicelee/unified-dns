import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  AlertTypes,
  Button,
  ButtonType,
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  Icon,
  Select,
  SimpleTable,
  Spinner,
  SpinnerAlignmentTypes,
  SpinnerSizeTypes,
  Tag,
  TagType,
  Typography,
} from "@digicert/dcone-common-ui";
import {
  faChevronDown,
  faChevronUp,
  faPen,
} from "@fortawesome/pro-regular-svg-icons";
import { ProjectEditStaleError } from "../../domain/projectEdit.ts";
import { productRepository } from "../../app/productRepository.ts";
import { getQuarters } from "../../lib/supabase/repository.ts";
import type { DbPerson, DbQuarter } from "../../lib/supabase/types.ts";
import type { BoardProject } from "../../pages/ProjectBoardPage/boardProject.ts";
import {
  attentionTypeLabel,
  blockedStyle,
  joinPeople,
  noUxRequiredStyle,
  riskLevelStyles,
} from "../../pages/ProjectBoardPage/boardProject.ts";
import {
  formatSizeWithDiscrepancy,
  resolveInitialQuarterLabel,
  sortQuartersDescending,
} from "../../pages/ProjectBoardPage/quarterContext.ts";
import {
  UxHealthEmpty,
  UxHealthPresentation,
} from "../../features/uxShipCheck/UxHealthPresentation.tsx";
import { LinkList } from "../LinkList/LinkList";
import { StatusBadge } from "../StatusBadge/StatusBadge";
import { ProjectEditForm } from "./ProjectEditForm.tsx";
import { groupLinks } from "./linkGroups.ts";
import {
  buildProjectEditPayload,
  buildProjectAllocationPayload,
  buildProjectCreatePayload,
  createProjectCreateForm,
  createProjectEditForm,
  hasProjectEditValidationErrors,
  serializeProjectEditForm,
  validateProjectEditForm,
  type ProjectEditFormModel,
  type ProjectEditValidationErrors,
} from "./projectEditForm.ts";
import styles from "./ProjectDrawer.module.scss";

interface ProjectDrawerProps {
  project?: BoardProject;
  createOpen?: boolean;
  pageSelectedQuarter: string;
  allQuartersValue: string;
  currentQuarterLabel?: string;
  onClose: () => void;
  onSaved: (
    projectId: string,
    lifecycleChange?: "archived" | "restored",
  ) => Promise<void>;
  onCreated?: (projectKey: string, startUxShipCheck?: boolean) => Promise<void>;
  onDirtyChange?: (dirty: boolean) => void;
  createdNotice?: boolean;
  onRunUxShipCheck?: (project: BoardProject) => void;
  onDeleteUxAssessment?: (
    projectId: string,
    assessmentId: string,
  ) => Promise<void>;
}

const EMPTY = "—";
const DRAWER_WIDTH = "min(860px, 100vw)";
const prototypeDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const formatPrototypeDate = (prototypeUpdatedAt: string) =>
  prototypeDateFormatter.format(new Date(`${prototypeUpdatedAt}T00:00:00Z`));

function CreateProjectDrawer({
  open,
  pageSelectedQuarter,
  allQuartersValue,
  currentQuarterLabel,
  onClose,
  onCreated,
  onDirtyChange,
}: {
  open: boolean;
  pageSelectedQuarter: string;
  allQuartersValue: string;
  currentQuarterLabel?: string;
  onClose: () => void;
  onCreated: (projectKey: string, startUxShipCheck?: boolean) => Promise<void>;
  onDirtyChange?: (dirty: boolean) => void;
}) {
  const [form, setForm] = useState<ProjectEditFormModel>();
  const [original, setOriginal] = useState("");
  const [people, setPeople] = useState<DbPerson[]>([]);
  const [quarters, setQuarters] = useState<DbQuarter[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const [validation, setValidation] = useState<ProjectEditValidationErrors>({
    quarterRows: {},
    linkRows: {},
  });
  const dirty = Boolean(form && serializeProjectEditForm(form) !== original);

  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    Promise.all([productRepository.getPeople(), getQuarters()])
      .then(([availablePeople, availableQuarters]) => {
        if (cancelled) return;
        const label =
          pageSelectedQuarter === allQuartersValue
            ? currentQuarterLabel
            : pageSelectedQuarter;
        const initialQuarter =
          availableQuarters.find((quarter) => quarter.label === label) ??
          availableQuarters[0];
        if (!initialQuarter)
          throw new Error("No planning quarter is available for this project.");
        const nextForm = createProjectCreateForm(initialQuarter);
        setPeople(availablePeople);
        setQuarters(availableQuarters);
        setForm(nextForm);
        setOriginal(serializeProjectEditForm(nextForm));
      })
      .catch((loadError: unknown) => {
        if (!cancelled) setError(loadErrorMessage(loadError, "form"));
      });
    return () => {
      cancelled = true;
    };
  }, [open, pageSelectedQuarter, allQuartersValue, currentQuarterLabel]);

  const requestClose = () => {
    if (
      dirty &&
      !window.confirm("Discard unsaved changes to this new project?")
    )
      return;
    onDirtyChange?.(false);
    onClose();
  };
  const submit = async (startUxShipCheck = false) => {
    if (!form || saving) return;
    const nextValidation = validateProjectEditForm(form, true);
    setValidation(nextValidation);
    if (hasProjectEditValidationErrors(nextValidation)) {
      setError("Fix the highlighted fields, then add the project again.");
      return;
    }
    setSaving(true);
    setError(undefined);
    try {
      const result = await productRepository.createProject(buildProjectCreatePayload(form));
      onDirtyChange?.(false);
      await onCreated(result.projectKey, startUxShipCheck);
    } catch (createError) {
      setError(saveErrorMessage(createError, "create"));
    } finally {
      setSaving(false);
    }
  };
  return (
    <Drawer
      open={open}
      onClose={requestClose}
      width={DRAWER_WIDTH}
      header={
        <DrawerHeader
          closable
          onClose={requestClose}
          // description="Create project"
          label={
            <div className={styles.headerLabel}>
              <span className={styles.headerName}>Add project</span>
            </div>
          }
        />
      }
      content={
        <DrawerContent className={styles.content}>
          {error && (
            <Alert
              bannerType={AlertTypes.ERROR}
              title="Couldn't add project"
              description={error}
            />
          )}
          {!form && !error && (
            <div className={styles.editLoading}>
              <Spinner
                size={SpinnerSizeTypes.LARGE}
                alignment={SpinnerAlignmentTypes.CENTER}
                spinning
              >
                Loading project form…
              </Spinner>
            </div>
          )}
          {form && (
            <ProjectEditForm
              form={form}
              validation={validation}
              people={people}
              quarters={quarters}
              mode="create"
              disabled={saving}
              onChange={(next) => {
                setForm(next);
                setError(undefined);
              }}
            />
          )}
        </DrawerContent>
      }
      footer={
        form ? (
          <DrawerFooter className={styles.editFooter}>
            <div className={styles.editFooterStatus} aria-live="polite">
              {!error && dirty && <span>Unsaved changes</span>}
            </div>
            <div className={styles.editFooterActions}>
              <Button
                type="button"
                buttonType={ButtonType.SECONDARY}
                disabled={saving}
                onClick={requestClose}
              >
                Cancel
              </Button>
              <Button
                type="button"
                buttonType={ButtonType.PRIMARY}
                loading={saving}
                disabled={saving || !dirty}
                onClick={() => submit()}
              >
                Add project
              </Button>
              {/* {form.uxRequired && (
                <Button
                  type="button"
                  buttonType={ButtonType.SECONDARY}
                  loading={saving}
                  disabled={saving || !dirty}
                  onClick={() => submit(true)}
                >
                  Add and run UX Ship Check
                </Button>
              )} */}
            </div>
          </DrawerFooter>
        ) : undefined
      }
    />
  );
}

function errorText(error: unknown): string {
  return error instanceof Error
    ? error.message
    : typeof error === "object" &&
        error !== null &&
        "message" in error &&
        typeof error.message === "string"
      ? error.message
      : "";
}

function saveErrorMessage(
  error: unknown,
  operation: "create" | "save",
): string {
  const message = errorText(error);
  const action =
    operation === "create" ? "add the project" : "save your changes";

  if (message.includes("CREATE_PROJECT_KEY_COLLISION")) {
    return "A project with a similar name already exists. Change the project name, then try again. Nothing was created.";
  }
  if (message.includes("EDIT_PROJECT_STALE")) {
    return "This project was updated elsewhere. Reload the latest version before saving your changes.";
  }
  if (message.startsWith("A designer allocation can only be saved")) {
    return message;
  }
  if (message.includes("VALIDATION")) {
    return "Some project details need attention. Review the highlighted fields, then try again. Nothing was saved.";
  }
  if (message.includes("NOT_FOUND")) {
    return "This project is no longer available. Close this drawer and refresh the board.";
  }
  if (message.includes("sort_order") || message.includes("planning order")) {
    return `We couldn’t ${action} because the planning order could not be assigned. Your entries are still here; try again.`;
  }
  if (message.includes("Failed to fetch") || message.includes("NetworkError")) {
    return `We couldn’t ${action} because the connection was interrupted. Your entries are still here; check your connection and try again.`;
  }
  return `We couldn’t ${action}. Your entries are still here; try again.`;
}

function loadErrorMessage(error: unknown, subject: "project" | "form"): string {
  if (errorText(error).includes("No planning quarter")) {
    return "No planning quarter is available yet. Add a planning quarter before creating a project.";
  }
  return subject === "project"
    ? "We couldn’t load the latest project details. Close this drawer and try again."
    : "We couldn’t load the people and quarter options needed for this form. Close this drawer and try again.";
}

function Field({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <div className={`${styles.field} ${full ? styles.fieldFull : ""}`}>
      <Typography
        variant="text"
        textType="default"
        textSize="small"
        weight="bold"
        color="subtext"
      >
        {label}
      </Typography>
      <div className={styles.fieldValue}>{children}</div>
    </div>
  );
}

function FieldGrid({
  children,
  columns = 2,
}: {
  children: React.ReactNode;
  columns?: 2 | 3;
}) {
  return (
    <div
      className={`${styles.fieldGrid} ${columns === 3 ? styles.fieldGrid3 : ""}`}
    >
      {children}
    </div>
  );
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function ProjectDrawer({
  project,
  createOpen = false,
  pageSelectedQuarter,
  allQuartersValue,
  currentQuarterLabel,
  onClose,
  onSaved,
  onCreated,
  onDirtyChange,
  createdNotice = false,
  onRunUxShipCheck,
  onDeleteUxAssessment,
}: ProjectDrawerProps) {
  const raw = project?.raw;
  const [localQuarterLabel, setLocalQuarterLabel] = useState<string>();
  const [expandedNotes, setExpandedNotes] = useState<Set<string>>(new Set());
  const [editMode, setEditMode] = useState<"read" | "loading" | "edit">("read");
  const [editForm, setEditForm] = useState<ProjectEditFormModel>();
  const [originalEditForm, setOriginalEditForm] = useState("");
  const [expectedUpdatedAt, setExpectedUpdatedAt] = useState("");
  const [people, setPeople] = useState<DbPerson[]>([]);
  const [quarters, setQuarters] = useState<DbQuarter[]>([]);
  const [saving, setSaving] = useState(false);
  const [deletingAssessment, setDeletingAssessment] = useState(false);
  const [saveError, setSaveError] = useState<string>();
  const [stale, setStale] = useState(false);
  const [blockerNoteRequired, setBlockerNoteRequired] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string>();
  const emptyValidation = (): ProjectEditValidationErrors => ({
    quarterRows: {},
    linkRows: {},
  });
  const [validation, setValidation] =
    useState<ProjectEditValidationErrors>(emptyValidation);

  // Re-derive the default quarter only when a *different* project opens —
  // adjusting state during render (not in an effect) so the local selector
  // below isn't clobbered by unrelated page state changes while the drawer
  // stays open on the same project. See https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
  const [openProjectId, setOpenProjectId] = useState<string>();
  if (raw?.id !== openProjectId) {
    setOpenProjectId(raw?.id);
    setLocalQuarterLabel(
      raw
        ? resolveInitialQuarterLabel(
            raw.quarters,
            pageSelectedQuarter,
            allQuartersValue,
            currentQuarterLabel,
          )
        : undefined,
    );
    setExpandedNotes(new Set());
    setEditMode("read");
    setEditForm(undefined);
    setOriginalEditForm("");
    setExpectedUpdatedAt("");
    setSaving(false);
    setSaveError(undefined);
    setStale(false);
    setBlockerNoteRequired(false);
    setSuccessMessage(undefined);
  }

  const dirty = Boolean(
    editForm && serializeProjectEditForm(editForm) !== originalEditForm,
  );

  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  useEffect(() => {
    if (!dirty) return;
    const warnBeforeUnload = (event: BeforeUnloadEvent) =>
      event.preventDefault();
    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => window.removeEventListener("beforeunload", warnBeforeUnload);
  }, [dirty]);

  const sortedQuarters = useMemo(
    () => (raw ? sortQuartersDescending(raw.quarters) : []),
    [raw],
  );
  const activeQuarter =
    sortedQuarters.find((quarter) => quarter.label === localQuarterLabel) ??
    sortedQuarters[0];

  const linkGroups = useMemo(
    () => (project ? groupLinks(project.links) : []),
    [project],
  );

  if (!project || !raw) {
    if (createOpen && onCreated)
      return (
        <CreateProjectDrawer
          open
          pageSelectedQuarter={pageSelectedQuarter}
          allQuartersValue={allQuartersValue}
          currentQuarterLabel={currentQuarterLabel}
          onClose={onClose}
          onCreated={onCreated}
          onDirtyChange={onDirtyChange}
        />
      );
    return <Drawer open={false} onClose={onClose} />;
  }

  const loadEditData = async () => {
    const [read, availablePeople, availableQuarters] = await Promise.all([
      productRepository.getProjectEditByKey(raw.projectKey),
      productRepository.getPeople(),
      getQuarters(),
    ]);
    if (!read) throw new Error("This project is no longer available.");
    const allocations = await productRepository.getProjectAllocations(read.project.id);
    const nextForm = createProjectEditForm(read, allocations);
    setPeople(availablePeople);
    setQuarters(availableQuarters);
    setEditForm(nextForm);
    setOriginalEditForm(serializeProjectEditForm(nextForm));
    setExpectedUpdatedAt(read.project.updatedAt);
    setValidation(emptyValidation());
    setSaveError(undefined);
    setStale(false);
    setBlockerNoteRequired(false);
    setEditMode("edit");
    return read;
  };

  const startEditing = async () => {
    setEditMode("loading");
    setSuccessMessage(undefined);
    try {
      await loadEditData();
    } catch (error) {
      setSaveError(loadErrorMessage(error, "project"));
      setEditMode("read");
    }
  };

  const confirmDiscard = () =>
    !dirty || window.confirm("Discard unsaved changes to this project?");
  const requestClose = () => {
    if (!confirmDiscard()) return;
    onDirtyChange?.(false);
    onClose();
  };
  const cancelEditing = () => {
    if (!confirmDiscard()) return;
    setEditMode("read");
    setEditForm(undefined);
    setOriginalEditForm("");
    setSaveError(undefined);
    setStale(false);
  };

  const reloadLatest = async () => {
    setEditMode("loading");
    try {
      await loadEditData();
    } catch (error) {
      setSaveError(loadErrorMessage(error, "project"));
      setEditMode("edit");
    }
  };

  const submitEdit = async () => {
    if (!editForm || saving) return;
    const errors = validateProjectEditForm(editForm, blockerNoteRequired);
    setValidation(errors);
    if (hasProjectEditValidationErrors(errors)) {
      setSaveError("Fix the highlighted fields, then save your changes again.");
      return;
    }
    setSaving(true);
    setSaveError(undefined);
    setStale(false);
    try {
      const result = await productRepository.saveProjectEditWithAllocations(
        raw.id,
        expectedUpdatedAt,
        buildProjectEditPayload(editForm),
        buildProjectAllocationPayload(editForm),
      );
      setExpectedUpdatedAt(result.updatedAt);
      setOriginalEditForm(serializeProjectEditForm(editForm));
      onDirtyChange?.(false);
      try {
        await onSaved(raw.id);
        setSuccessMessage("Your project details are up to date.");
      } catch {
        setSuccessMessage(
          "Your changes were saved, but the board could not refresh. Reload the page to see the latest details.",
        );
      }
      setEditMode("read");
      setEditForm(undefined);
    } catch (error) {
      if (error instanceof ProjectEditStaleError) {
        setStale(true);
        setSaveError(
          "This project was updated elsewhere. Reload the latest version before saving your changes.",
        );
      } else {
        setSaveError(saveErrorMessage(error, "save"));
      }
    } finally {
      setSaving(false);
    }
  };

  const changeArchiveState = async () => {
    if (saving) return;
    const description = raw.archived
      ? "Restore this project to the active Projects view?"
      : "Archive this project? It will be removed from the active Projects view but none of its data will be deleted.";
    if (!window.confirm(description)) return;

    setSaving(true);
    setSaveError(undefined);
    try {
      const read = await productRepository.getProjectEditByKey(raw.projectKey);
      if (!read) throw new Error("This project is no longer available.");
      const archiveForm = {
        ...createProjectEditForm(read),
        archived: !read.project.archived,
      };
      const allocations = await productRepository.getProjectAllocations(read.project.id);
      await productRepository.saveProjectEditWithAllocations(
        read.project.id,
        read.project.updatedAt,
        buildProjectEditPayload(archiveForm),
        allocations.map((allocation) => ({
          projectQuarterId: allocation.projectQuarterId,
          personId: allocation.personId,
          allocatedDays: allocation.allocatedDays,
        })),
      );
      onDirtyChange?.(false);
      await onSaved(
        read.project.id,
        archiveForm.archived ? "archived" : "restored",
      );
    } catch (error) {
      setSaveError(saveErrorMessage(error, "save"));
    } finally {
      setSaving(false);
    }
  };

  const launchUxShipCheck = () => {
    if (!onRunUxShipCheck) return;
    if (
      dirty &&
      !window.confirm(
        "Discard unsaved project changes and run a new UX Ship Check?",
      )
    )
      return;
    onDirtyChange?.(false);
    onRunUxShipCheck(project);
  };
  const removeAssessment = async (assessmentToDelete = assessment) => {
    if (!assessmentToDelete || !onDeleteUxAssessment || deletingAssessment)
      return;
    if (!window.confirm("Delete this UX assessment? This cannot be undone."))
      return;
    setDeletingAssessment(true);
    try {
      await onDeleteUxAssessment(raw.id, assessmentToDelete.id);
    } catch (error) {
      setSaveError(loadErrorMessage(error, "project"));
    } finally {
      setDeletingAssessment(false);
    }
  };

  const toggleNotes = (label: string) => {
    setExpandedNotes((current) => {
      const next = new Set(current);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  };

  const assessment = raw.latestAssessment;
  const ux = assessment ? riskLevelStyles[assessment.riskLevel] : undefined;

  return (
    <Drawer
      open
      onClose={requestClose}
      width={DRAWER_WIDTH}
      header={
        <DrawerHeader
          closable
          onClose={requestClose}
          description={editMode !== "read" ? "Editing project" : undefined}
          actions={
            editMode === "read" && !raw.archived
              ? [
                  {
                    icon: <Icon icon={faPen} aria-hidden="true" />,
                    label: "Edit",
                    onClick: startEditing,
                  },
                ]
              : undefined
          }
          label={
            <div className={styles.headerLabel}>
              <span className={styles.headerName}>{project.name}</span>
              <div className={styles.headerBadges}>
                <StatusBadge
                  label={project.statusLabel}
                  foreground={project.statusStyle.foreground}
                  background={project.statusStyle.background}
                  locked={project.statusStyle.locked}
                />
                {raw.archived && (
                  <StatusBadge
                    label="Archived"
                    foreground="#636A6E"
                    background="#F0F3F5"
                  />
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
          }
        />
      }
      content={
        <DrawerContent className={styles.content}>
          {successMessage && (
            <Alert
              bannerType={AlertTypes.SUCCESS}
              title="Changes saved"
              description={successMessage}
            />
          )}
          {saveError && editMode === "read" && (
            <Alert
              bannerType={AlertTypes.ERROR}
              title="Couldn’t update project"
              description={saveError}
            />
          )}
          {createdNotice && editMode === "read" && (
            <Alert
              bannerType={AlertTypes.SUCCESS}
              title="Project created"
              description="The project is now on the board and ready to review or edit."
            />
          )}
          {editMode === "loading" && (
            <div className={styles.editLoading} aria-live="polite">
              <Spinner
                size={SpinnerSizeTypes.LARGE}
                alignment={SpinnerAlignmentTypes.CENTER}
                spinning
              >
                Loading project editor…
              </Spinner>
            </div>
          )}
          {editMode === "edit" && editForm && (
            <ProjectEditForm
              form={editForm}
              validation={validation}
              people={people}
              quarters={quarters}
              latestAssessment={raw.latestAssessment}
              uxRequired={raw.uxRequired}
              disabled={saving}
              onArchive={changeArchiveState}
              onRunUxShipCheck={launchUxShipCheck}
              onChange={(nextForm) => {
                if (!editForm.isBlocked && nextForm.isBlocked)
                  setBlockerNoteRequired(true);
                setEditForm(nextForm);
                setSaveError(undefined);
              }}
            />
          )}
          {editMode === "read" && (
            <>
              {raw.archived && (
                <Section title="Project status">
                  <p style={{ margin: "0" }}>
                    This project is archived and read-only until it is restored.
                  </p>
                  <Button
                    type="button"
                    buttonType={ButtonType.SECONDARY}
                    loading={saving}
                    disabled={saving}
                    onClick={changeArchiveState}
                  >
                    Restore project
                  </Button>
                </Section>
              )}
              <Section title="Overview">
                {raw.isBlocked && raw.blockerNote?.trim() && (
                  <p className={styles.blocker}>{raw.blockerNote}</p>
                )}
                <Field label="Summary" full>
                  {raw.summary?.trim() || EMPTY}
                </Field>
                <Field label="Goal" full>
                  {raw.goal?.trim() || EMPTY}
                </Field>
                {raw.projectType && (
                  <Field label="Project type">{raw.projectType}</Field>
                )}
                {raw.notes?.trim() && (
                  <Field label="Notes" full>
                    {raw.notes}
                  </Field>
                )}
                <Field label="Prototype updated">
                  {raw.prototypeUpdatedAt
                    ? formatPrototypeDate(raw.prototypeUpdatedAt)
                    : "Not available"}
                </Field>
              </Section>

              {raw.unresolvedAttention.length > 0 && (
                <Section
                  title={`Needs attention (${raw.unresolvedAttention.length})`}
                >
                  <ul className={styles.attentionList}>
                    {raw.unresolvedAttention.map((item) => (
                      <li key={item.id}>
                        <Tag type={TagType.GENERIC}>
                          {attentionTypeLabel(item.type)}
                        </Tag>
                        {item.note?.trim() && (
                          <Typography
                            variant="text"
                            textType="default"
                            textSize="small"
                            color="subtext"
                          >
                            {item.note}
                          </Typography>
                        )}
                      </li>
                    ))}
                  </ul>
                </Section>
              )}

              <Section title="Quarter planning">
                {sortedQuarters.length > 1 ? (
                  <Select
                    label="Quarter"
                    size="s"
                    density="small"
                    value={activeQuarter?.label}
                    onChange={(value) => setLocalQuarterLabel(value as string)}
                    options={sortedQuarters.map((quarter) => ({
                      value: quarter.label,
                      label: quarter.label,
                    }))}
                  />
                ) : (
                  activeQuarter && (
                    <Typography
                      variant="text"
                      textType="default"
                      textSize="small"
                      weight="bold"
                      color="subtext"
                    >
                      {activeQuarter.label}
                    </Typography>
                  )
                )}
                {activeQuarter ? (
                  <>
                    <FieldGrid columns={3}>
                      <Field label="Priority">
                        {activeQuarter.priority ?? EMPTY}
                      </Field>
                      <Field label="Estimate">
                        {activeQuarter.estimateDays != null
                          ? `${activeQuarter.estimateDays} days`
                          : EMPTY}
                      </Field>
                      <Field label="Size">
                        {formatSizeWithDiscrepancy(
                          activeQuarter.size,
                          activeQuarter.sourceSize,
                        )}
                      </Field>
                      <Field label="Planning order">
                        {activeQuarter.sortOrder ?? EMPTY}
                      </Field>
                      <Field label="Milestone">{raw.milestone ?? EMPTY}</Field>
                    </FieldGrid>
                    {activeQuarter.notes?.trim() && (
                      <Field label="Quarter notes" full>
                        {activeQuarter.notes}
                      </Field>
                    )}
                  </>
                ) : (
                  <Typography
                    variant="text"
                    textType="default"
                    textSize="default"
                    color="subtext"
                  >
                    Not planned for any quarter yet.
                  </Typography>
                )}
              </Section>

              <div className={styles.supportGrid}>
                <Section title="People">
                  <FieldGrid>
                    <Field label="Designer">
                      {joinPeople(raw.designers) || EMPTY}
                    </Field>
                    <Field label="PM">
                      {joinPeople(raw.productManagers) || EMPTY}
                    </Field>
                    <Field label="Content">
                      {joinPeople(raw.content) || EMPTY}
                    </Field>
                    <Field label="Dev Lead">
                      {joinPeople(raw.devLeads) || EMPTY}
                    </Field>
                    <Field label="Contributors" full>
                      {joinPeople(raw.contributors) || EMPTY}
                    </Field>
                  </FieldGrid>
                </Section>

                <Section title="Artifacts">
                  {linkGroups.length === 0 ? (
                    <Typography
                      variant="text"
                      textType="default"
                      textSize="default"
                      color="subtext"
                    >
                      No links added.
                    </Typography>
                  ) : (
                    <div className={styles.artifactGrid}>
                      {linkGroups.map((group) => (
                        <div className={styles.linkGroup} key={group.label}>
                          <Typography
                            variant="text"
                            textType="default"
                            textSize="small"
                            weight="bold"
                            color="subtext"
                          >
                            {group.label}
                          </Typography>
                          <LinkList compact links={group.links} />
                        </div>
                      ))}
                    </div>
                  )}
                </Section>
              </div>
              <Section
                title="UX Health"
                action={
                  raw.uxRequired && onRunUxShipCheck ? (
                    <Button
                      buttonType={ButtonType.SECONDARY}
                      size="small"
                      type="button"
                      onClick={launchUxShipCheck}
                    >
                      Run new assessment
                    </Button>
                  ) : undefined
                }
              >
                {assessment && ux ? (
                  <div className={styles.healthPanel}>
                    <div className={styles.healthBody}>
                      <UxHealthPresentation
                        assessment={assessment}
                        hero
                        dense
                      />
                      <div className={styles.assessmentHistory}>
                        <strong>Assessment history</strong>
                        {raw.assessments.map((item, index) => (
                          <div
                            className={styles.assessmentHistoryRow}
                            key={item.id}
                          >
                            <span>
                              {index === 0 ? "Current · " : ""}
                              {new Date(item.assessedAt).toLocaleDateString(
                                "en-GB",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                },
                              )}
                              {" · "}
                              {riskLevelStyles[item.riskLevel].label}
                              {" · "}
                              {item.score ?? EMPTY} / 16
                            </span>
                            {onDeleteUxAssessment && (
                              <Button
                                buttonType={ButtonType.DESTRUCTIVEOUTLINE}
                                size="small"
                                type="button"
                                disabled={deletingAssessment}
                                loading={
                                  deletingAssessment &&
                                  item.id === assessment.id
                                }
                                onClick={() => removeAssessment(item)}
                              >
                                Delete
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <UxHealthEmpty
                    uxRequired={raw.uxRequired}
                  />
                )}
              </Section>

              <Section title="Quarter History">
                <SimpleTable
                  columns={[
                    { id: "quarter", label: "Quarter" },
                    { id: "priority", label: "Priority" },
                    { id: "estimate", label: "Estimate", align: "right" },
                    { id: "size", label: "Size" },
                  ]}
                  rows={sortedQuarters.map((quarter) => ({
                    id: quarter.quarterId,
                    cells: [
                      {
                        value: (
                          <span className={styles.quarterCell}>
                            {quarter.label}
                            {quarter.notes?.trim() && (
                              <Button
                                buttonType={ButtonType.BORDERLESS}
                                size="x-small"
                                type="button"
                                className={styles.notesToggle}
                                aria-expanded={expandedNotes.has(quarter.label)}
                                aria-label={`${expandedNotes.has(quarter.label) ? "Hide" : "Show"} notes for ${quarter.label}`}
                                onClick={() => toggleNotes(quarter.label)}
                                icon={
                                  <Icon
                                    icon={
                                      expandedNotes.has(quarter.label)
                                        ? faChevronUp
                                        : faChevronDown
                                    }
                                    aria-hidden="true"
                                  />
                                }
                              />
                            )}
                          </span>
                        ),
                      },
                      { value: quarter.priority ?? EMPTY },
                      {
                        value:
                          quarter.estimateDays != null
                            ? `${quarter.estimateDays}d`
                            : EMPTY,
                      },
                      {
                        value: formatSizeWithDiscrepancy(
                          quarter.size,
                          quarter.sourceSize,
                        ),
                      },
                    ],
                  }))}
                />
                {sortedQuarters
                  .filter(
                    (quarter) =>
                      quarter.notes?.trim() && expandedNotes.has(quarter.label),
                  )
                  .map((quarter) => (
                    <div className={styles.quarterNote} key={quarter.quarterId}>
                      <Typography
                        variant="text"
                        textType="default"
                        textSize="small"
                        weight="bold"
                        color="subtext"
                      >
                        {quarter.label} notes
                      </Typography>
                      <Typography
                        variant="text"
                        textType="default"
                        textSize="small"
                      >
                        {quarter.notes}
                      </Typography>
                    </div>
                  ))}
              </Section>
            </>
          )}
        </DrawerContent>
      }
      footer={
        editMode === "edit" ? (
          <DrawerFooter className={styles.editFooter}>
            <div className={styles.editFooterStatus} aria-live="polite">
              {saveError && (
                <span className={styles.saveError}>{saveError}</span>
              )}
              {!saveError && dirty && <span>Unsaved changes</span>}
            </div>
            <div className={styles.editFooterActions}>
              {stale && (
                <Button
                  type="button"
                  buttonType={ButtonType.SECONDARY}
                  disabled={saving}
                  onClick={reloadLatest}
                >
                  Reload latest
                </Button>
              )}
              <Button
                type="button"
                buttonType={ButtonType.SECONDARY}
                disabled={saving}
                onClick={cancelEditing}
              >
                Cancel
              </Button>
              <Button
                type="button"
                buttonType={ButtonType.PRIMARY}
                loading={saving}
                disabled={saving || !dirty || stale}
                onClick={submitEdit}
              >
                Save changes
              </Button>
            </div>
          </DrawerFooter>
        ) : undefined
      }
    />
  );
}
