import {
  Button,
  ButtonType,
  Icon,
  MultiSelect,
  Option,
} from "@digicert/dcone-common-ui";
import {
  faArrowDownLong,
  faArrowUpLong,
  faTrashAlt,
} from "@fortawesome/pro-regular-svg-icons";
import type { DomainProject } from "../../domain/project.ts";
import type {
  ProjectAttentionType,
  ProjectLinkType,
  ProjectPersonRole,
} from "../../domain/projectEdit.ts";
import { deriveProjectSize } from "../../domain/size.ts";
import type { DbPerson, DbQuarter } from "../../lib/supabase/types.ts";
import { domainStatusLabels } from "../../pages/ProjectBoardPage/boardProject.ts";
import { UxHealthEmpty, UxHealthPresentation } from '../../features/uxShipCheck/UxHealthPresentation.tsx';
import type {
  ProjectEditFormModel,
  ProjectEditValidationErrors,
  ProjectLinkFormRow,
  ProjectQuarterFormRow,
} from "./projectEditForm.ts";
import { hasMeaningfulQuarterPlanning } from "./projectEditForm.ts";
import styles from "./ProjectDrawer.module.scss";

interface ProjectEditFormProps {
  form: ProjectEditFormModel;
  validation: ProjectEditValidationErrors;
  people: DbPerson[];
  quarters: DbQuarter[];
  latestAssessment?: DomainProject["latestAssessment"];
  uxRequired?: boolean;
  mode?: "create" | "edit";
  disabled: boolean;
  onArchive?: () => void;
  onRunUxShipCheck?: () => void;
  onChange: (form: ProjectEditFormModel) => void;
}

const statusOptions = Object.entries(domainStatusLabels);
const projectTypeOptions = [
  ["feature", "Feature"],
  ["enhancement", "Enhancement"],
  ["discovery", "Discovery"],
  ["research", "Research"],
  ["migration", "Migration"],
  ["ux_refinement", "UX refinement"],
  ["platform_system", "Platform / system"],
  ["other", "Other"],
] as const;
const artifactTypeOptions = [
  ["figma", "Figma"],
  ["coded_prototype", "Coded prototype"],
  ["research", "Research"],
  ["mixed", "Mixed"],
  ["none", "None"],
] as const;
const linkTypeOptions: Array<[ProjectLinkType, string]> = [
  ["prototype", "Prototype"],
  ["figma", "Figma"],
  ["ux_jira", "UX Jira"],
  ["pm_jira", "PM Jira"],
  ["jira", "Jira"],
  ["research", "Research"],
  ["github", "GitHub"],
  ["prd", "PRD"],
  ["documentation", "Documentation"],
  ["concept", "Concept"],
  ["other", "Other"],
];
const attentionTypeOptions: Array<[ProjectAttentionType, string]> = [
  ["needs_decision", "Needs decision"],
  ["needs_pm", "Needs PM"],
  ["needs_engineering", "Needs engineering"],
  ["needs_ux", "Needs UX"],
  ["needs_content", "Needs content"],
  ["needs_leadership", "Needs leadership"],
];
const peopleRoles: Array<[ProjectPersonRole, string]> = [
  ["designer", "Designers"],
  ["pm", "PMs"],
  ["content", "Content"],
  ["dev_lead", "Dev leads"],
  ["contributor", "Contributors"],
];

const newKey = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;

function FormField({
  label,
  error,
  full,
  children,
}: {
  label: string;
  error?: string;
  full?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label
      className={`${styles.editField} ${full ? styles.editFieldFull : ""}`}
    >
      <span>{label}</span>
      {children}
      {error && <small className={styles.fieldError}>{error}</small>}
    </label>
  );
}

function NativeSelect({
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={styles.nativeControl} {...props}>
      {children}
    </select>
  );
}

function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={styles.nativeControl} {...props} />;
}

function NativeTextArea(
  props: React.TextareaHTMLAttributes<HTMLTextAreaElement>,
) {
  return (
    <textarea
      className={`${styles.nativeControl} ${styles.textArea}`}
      rows={3}
      {...props}
    />
  );
}

export function ProjectEditForm({
  form,
  validation,
  people,
  quarters,
  latestAssessment,
  mode = "edit",
  disabled,
  onArchive,
  onRunUxShipCheck,
  uxRequired = true,
  onChange,
}: ProjectEditFormProps) {
  const patch = (values: Partial<ProjectEditFormModel>) =>
    onChange({ ...form, ...values });
  const assignedQuarterIds = new Set(
    form.quarters.map(({ quarterId }) => quarterId),
  );
  const availableQuarters = quarters.filter(
    ({ id }) => !assignedQuarterIds.has(id),
  );
  const activeAttention = form.attention.filter(({ resolved }) => !resolved);
  const attentionHistory = form.attention.filter(({ resolved }) => resolved);

  const updateQuarter = (
    key: string,
    values: Partial<ProjectQuarterFormRow>,
  ) => {
    patch({
      quarters: form.quarters.map((row) =>
        row.key === key ? { ...row, ...values } : row,
      ),
    });
  };
  const removeQuarter = (row: ProjectQuarterFormRow) => {
    if (form.quarters.length === 1) return;
    if (mode === "edit" && row.isExisting && hasMeaningfulQuarterPlanning(row)) {
      const confirmed = window.confirm(
        `Remove ${row.label}? Its planning metadata and ${row.allocations.reduce((total, allocation) => total + (Number(allocation.allocatedDays) || 0), 0)} allocated designer days will be removed from this project. The global quarter will not be deleted.`,
      );
      if (!confirmed) return;
    }
    patch({ quarters: form.quarters.filter(({ key }) => key !== row.key) });
  };
  const addQuarter = (quarterId: string) => {
    const quarter = quarters.find(({ id }) => id === quarterId);
    if (!quarter) return;
    patch({
      quarters: [
        ...form.quarters,
        {
          key: newKey("quarter"),
          quarterId: quarter.id,
          label: quarter.label,
          priority: "",
          estimateDays: "",
          sourceSize: null,
          sortOrder: "",
          notes: "",
          isExisting: false,
          allocations: [],
        },
      ],
    });
  };
  const updateLink = (key: string, values: Partial<ProjectLinkFormRow>) => {
    patch({
      links: form.links.map((row) =>
        row.key === key ? { ...row, ...values } : row,
      ),
    });
  };
  const moveLink = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= form.links.length) return;
    const links = form.links.slice();
    [links[index], links[target]] = [links[target], links[index]];
    patch({ links });
  };

  return (
    <form
      id="project-edit-form"
      className={styles.editForm}
      onSubmit={(event) => event.preventDefault()}
    >
      <section className={styles.editSection}>
        <div className={styles.editSectionHeading}>
          <div>
            <span className={styles.sectionEyebrow}>Project metadata</span>
            <h2>Basics</h2>
          </div>
        </div>
        <div className={styles.editGrid}>
          <FormField label="Name" error={validation.name} full>
            <TextInput
              value={form.name}
              disabled={disabled}
              onChange={(event) => patch({ name: event.target.value })}
            />
          </FormField>
          <FormField label="Summary" full>
            <NativeTextArea
              value={form.summary}
              disabled={disabled}
              onChange={(event) => patch({ summary: event.target.value })}
            />
          </FormField>
          <FormField label="Goal" full>
            <NativeTextArea
              value={form.goal}
              disabled={disabled}
              onChange={(event) => patch({ goal: event.target.value })}
            />
          </FormField>
          <FormField label="Status">
            <NativeSelect
              value={form.status}
              disabled={disabled}
              onChange={(event) =>
                patch({
                  status: event.target.value as ProjectEditFormModel["status"],
                })
              }
            >
              {statusOptions.map(([value, label]) => (
                <option value={value} key={value}>
                  {label}
                </option>
              ))}
            </NativeSelect>
          </FormField>
          <FormField label="Project type">
            <NativeSelect
              value={form.projectType}
              disabled={disabled}
              onChange={(event) =>
                patch({
                  projectType: event.target
                    .value as ProjectEditFormModel["projectType"],
                })
              }
            >
              <option value="">Not set</option>
              {projectTypeOptions.map(([value, label]) => (
                <option value={value} key={value}>
                  {label}
                </option>
              ))}
            </NativeSelect>
          </FormField>
          <FormField label="Primary artifact type">
            <NativeSelect
              value={form.primaryArtifactType}
              disabled={disabled}
              onChange={(event) =>
                patch({
                  primaryArtifactType: event.target
                    .value as ProjectEditFormModel["primaryArtifactType"],
                })
              }
            >
              <option value="">Not set</option>
              {artifactTypeOptions.map(([value, label]) => (
                <option value={value} key={value}>
                  {label}
                </option>
              ))}
            </NativeSelect>
          </FormField>
          <FormField label="Milestone">
            <TextInput
              value={form.milestone}
              disabled={disabled}
              onChange={(event) => patch({ milestone: event.target.value })}
            />
          </FormField>
          <div className={`${styles.toggleGroup} ${styles.editFieldFull}`}>
            <label className={styles.toggleRow}>
              <input
                type="checkbox"
                checked={form.isBlocked}
                disabled={disabled}
                onChange={(event) =>
                  patch({
                    isBlocked: event.target.checked,
                    blockerNote: event.target.checked ? form.blockerNote : "",
                  })
                }
              />
              <span>
                <strong>Blocked</strong>
                <small>Project needs action before work can continue.</small>
              </span>
            </label>
            <label className={styles.toggleRow}>
              <input
                type="checkbox"
                checked={form.uxRequired}
                disabled={disabled}
                onChange={(event) =>
                  patch({ uxRequired: event.target.checked })
                }
              />
              <span>
                <strong>UX work required</strong>
                <small>
                  Keep UX review and assessment in this project's workflow.
                </small>
              </span>
            </label>
          </div>
          {form.isBlocked && (
            <FormField label="Blocker note" error={validation.blockerNote} full>
              <NativeTextArea
                value={form.blockerNote}
                disabled={disabled}
                onChange={(event) => patch({ blockerNote: event.target.value })}
              />
            </FormField>
          )}
          <FormField label="Project notes" full>
            <NativeTextArea
              value={form.notes}
              disabled={disabled}
              onChange={(event) => patch({ notes: event.target.value })}
            />
          </FormField>
        </div>
      </section>

      <section className={styles.editSection}>
        <div className={styles.editSectionHeading}>
          <div>
            <span className={styles.sectionEyebrow}>Per-quarter metadata</span>
            <h2>Quarter planning</h2>
          </div>
          {availableQuarters.length > 0 && (
            <NativeSelect
              aria-label="Add quarter"
              value=""
              disabled={disabled}
              onChange={(event) => addQuarter(event.target.value)}
            >
              <option value="">Add quarter…</option>
              {availableQuarters.map((quarter) => (
                <option value={quarter.id} key={quarter.id}>
                  {quarter.label}
                </option>
              ))}
            </NativeSelect>
          )}
        </div>
        {validation.quarters && (
          <p className={styles.sectionError}>{validation.quarters}</p>
        )}
        <div className={styles.quarterEditList}>
          {form.quarters.map((quarter) => {
            const estimate = quarter.estimateDays.trim()
              ? Number(quarter.estimateDays)
              : null;
            return (
              <article className={styles.quarterEditCard} key={quarter.key}>
                <div className={styles.quarterEditHeader}>
                  <strong>{quarter.label}</strong>
                  <Button
                    buttonType={ButtonType.BORDERLESS}
                    size="x-small"
                    type="button"
                    disabled={disabled || form.quarters.length === 1}
                    onClick={() => removeQuarter(quarter)}
                  >
                    Remove quarter
                  </Button>
                </div>
                <div className={styles.quarterEditGrid}>
                  <FormField label="Priority">
                    <NativeSelect
                      value={quarter.priority}
                      disabled={disabled}
                      onChange={(event) =>
                        updateQuarter(quarter.key, {
                          priority: event.target
                            .value as ProjectQuarterFormRow["priority"],
                        })
                      }
                    >
                      <option value="">Not set</option>
                      {["P0", "P1", "P2", "P3"].map((value) => (
                        <option key={value}>{value}</option>
                      ))}
                    </NativeSelect>
                  </FormField>
                  <FormField label="Estimate days">
                    <TextInput
                      inputMode="decimal"
                      value={quarter.estimateDays}
                      disabled={disabled}
                      onChange={(event) =>
                        updateQuarter(quarter.key, {
                          estimateDays: event.target.value,
                        })
                      }
                    />
                  </FormField>
                  <FormField label="Size">
                    <output className={styles.readOnlyValue}>
                      {Number.isFinite(estimate)
                        ? (deriveProjectSize(estimate) ?? "—")
                        : "—"}
                    </output>
                  </FormField>
                  {mode === "edit" && (
                    <FormField label="Planning order">
                      <TextInput
                        inputMode="numeric"
                        value={quarter.sortOrder}
                        disabled={disabled}
                        onChange={(event) =>
                          updateQuarter(quarter.key, {
                            sortOrder: event.target.value,
                          })
                        }
                      />
                    </FormField>
                  )}
                  <FormField label="Quarter notes" full>
                    <NativeTextArea
                      rows={2}
                      value={quarter.notes}
                      disabled={disabled}
                      onChange={(event) =>
                        updateQuarter(quarter.key, {
                          notes: event.target.value,
                        })
                      }
                    />
                  </FormField>
                </div>
                {mode === "edit" && (
                  <div className={styles.allocationEditor}>
                    <strong>Designer allocation</strong>
                    <p>
                      A designer must be on {quarter.label}&rsquo;s capacity team
                      before their allocation can be saved.
                    </p>
                    {estimate === null || !Number.isFinite(estimate) ? (
                      <p>Add an estimate before allocating designer days.</p>
                    ) : form.people.designer.length === 0 ? (
                      <p>Assign a designer in People before allocating days.</p>
                    ) : (
                      <>
                        {form.people.designer.map((personId) => {
                          const allocation = quarter.allocations.find((item) => item.personId === personId)
                          const person = people.find((item) => item.id === personId)
                          return <label key={personId}>{person?.name ?? 'Designer'}<TextInput inputMode="decimal" value={allocation?.allocatedDays ?? ''} disabled={disabled} onChange={(event) => updateQuarter(quarter.key, { allocations: [...quarter.allocations.filter((item) => item.personId !== personId), { personId, allocatedDays: event.target.value }] })} /></label>
                        })}
                        <p>{quarter.allocations.reduce((total, item) => total + (Number(item.allocatedDays) || 0), 0)} / {estimate}d allocated · {Math.max(0, estimate - quarter.allocations.reduce((total, item) => total + (Number(item.allocatedDays) || 0), 0))}d unallocated</p>
                      </>
                    )}
                  </div>
                )}
                {validation.quarterRows[quarter.key] && (
                  <p className={styles.sectionError}>
                    {validation.quarterRows[quarter.key]}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <details className={styles.editSection} open>
        <summary>
          <span>People</span>
          <small>Assign existing people by role</small>
        </summary>
        <div className={styles.peopleEditGrid}>
          {peopleRoles.map(([role, label]) => (
            <MultiSelect
              key={role}
              label={label}
              size="m"
              density="small"
              mode="multiple"
              showSearch
              optionFilterProp="children"
              listHeight={360}
              dropdownStyle={{ minWidth: 360 }}
              className={styles.peopleSelect}
              style={{ width: "100%" }}
              value={form.people[role]}
              disabled={disabled}
              onChange={(value) =>
                patch({ people: { ...form.people, [role]: value as string[] } })
              }
            >
              {people.map((person) => (
                <Option key={person.id} value={person.id}>
                  {person.name}
                  {person.active ? "" : " (inactive)"}
                </Option>
              ))}
            </MultiSelect>
          ))}
        </div>
      </details>

      <details className={styles.editSection} open>
        <summary>
          <span>Links</span>
          <small>
            {form.links.length} {form.links.length === 1 ? "link" : "links"}
          </small>
        </summary>
        <div className={styles.linkEditList}>
          <FormField
            label="Prototype updated"
            error={validation.prototypeUpdatedAt}
            full
          >
            <TextInput
              type="date"
              value={form.prototypeUpdatedAt}
              disabled={disabled}
              aria-describedby="prototype-updated-help"
              onChange={(event) =>
                patch({ prototypeUpdatedAt: event.target.value })
              }
            />
            <small id="prototype-updated-help" className={styles.fieldHelper}>
              When PX last made a meaningful prototype/design update.
            </small>
          </FormField>
          {form.links.length === 0 && (
            <p className={styles.compactEmpty}>
              No links added. Add the first artifact or reference.
            </p>
          )}
          {form.links.map((link, index) => (
            <article className={styles.linkEditRow} key={link.key}>
              <div className={styles.linkFields}>
                <FormField label="Type">
                  <NativeSelect
                    value={link.type}
                    disabled={disabled}
                    onChange={(event) =>
                      updateLink(link.key, {
                        type: event.target.value as ProjectLinkType,
                      })
                    }
                  >
                    {linkTypeOptions.map(([value, label]) => (
                      <option value={value} key={value}>
                        {label}
                      </option>
                    ))}
                  </NativeSelect>
                </FormField>
                <FormField label="Label">
                  <TextInput
                    value={link.label}
                    disabled={disabled}
                    onChange={(event) =>
                      updateLink(link.key, { label: event.target.value })
                    }
                  />
                </FormField>
                <FormField label="URL">
                  <TextInput
                    placeholder="/prototype-path or https://example.com"
                    value={link.url}
                    disabled={disabled}
                    onChange={(event) =>
                      updateLink(link.key, { url: event.target.value })
                    }
                  />
                </FormField>
              </div>
              <div
                className={styles.linkRowActions}
                aria-label={`Actions for ${link.label || "link"}`}
              >
                <Button
                  type="button"
                  size="x-small"
                  buttonType={ButtonType.BORDERLESS}
                  disabled={disabled || index === 0}
                  onClick={() => moveLink(index, -1)}
                  aria-label="Move link up"
                  title="Move link up"
                >
                  <Icon icon={faArrowUpLong} aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  size="x-small"
                  buttonType={ButtonType.BORDERLESS}
                  disabled={disabled || index === form.links.length - 1}
                  onClick={() => moveLink(index, 1)}
                  aria-label="Move link down"
                  title="Move link down"
                >
                  <Icon icon={faArrowDownLong} aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  size="x-small"
                  buttonType={ButtonType.BORDERLESS}
                  disabled={disabled}
                  onClick={() =>
                    patch({
                      links: form.links.filter(({ key }) => key !== link.key),
                    })
                  }
                  aria-label="Remove link"
                  title="Remove link"
                >
                  <Icon icon={faTrashAlt} aria-hidden="true" />
                </Button>
              </div>
              {validation.linkRows[link.key] && (
                <p className={styles.sectionError}>
                  {validation.linkRows[link.key]}
                </p>
              )}
            </article>
          ))}
          <Button
            type="button"
            size="small"
            buttonType={ButtonType.SECONDARY}
            disabled={disabled}
            onClick={() =>
              patch({
                links: [
                  ...form.links,
                  { key: newKey("link"), type: "other", label: "", url: "" },
                ],
              })
            }
          >
            Add link
          </Button>
        </div>
      </details>

      <details className={styles.editSection} open>
        <summary>
          <span>Attention</span>
          <small>{activeAttention.length} active</small>
        </summary>
        <div className={styles.attentionEditList}>
          {activeAttention.length === 0 && (
            <p className={styles.compactEmpty}>
              No active attention items. Add one when the project needs a
              structured follow-up.
            </p>
          )}
          {activeAttention.map((item) => (
            <article className={styles.attentionEditRow} key={item.key}>
              <FormField label="Attention type">
                <NativeSelect
                  value={item.type}
                  disabled={disabled}
                  onChange={(event) =>
                    patch({
                      attention: form.attention.map((row) =>
                        row.key === item.key
                          ? {
                              ...row,
                              type: event.target.value as ProjectAttentionType,
                            }
                          : row,
                      ),
                    })
                  }
                >
                  {attentionTypeOptions.map(([value, label]) => (
                    <option value={value} key={value}>
                      {label}
                    </option>
                  ))}
                </NativeSelect>
              </FormField>
              <FormField label="Note">
                <TextInput
                  value={item.note}
                  disabled={disabled}
                  onChange={(event) =>
                    patch({
                      attention: form.attention.map((row) =>
                        row.key === item.key
                          ? { ...row, note: event.target.value }
                          : row,
                      ),
                    })
                  }
                />
              </FormField>
              <Button
                type="button"
                size="x-small"
                buttonType={ButtonType.BORDERLESS}
                disabled={disabled}
                onClick={() =>
                  patch({
                    attention: item.id
                      ? form.attention.map((row) =>
                          row.key === item.key ? { ...row, resolved: true } : row,
                        )
                      : form.attention.filter((row) => row.key !== item.key),
                  })
                }
              >
                {item.id ? "Resolve item" : "Remove item"}
              </Button>
            </article>
          ))}
          <Button
            type="button"
            size="small"
            buttonType={ButtonType.SECONDARY}
            disabled={disabled}
            onClick={() =>
              patch({
                attention: [
                  ...form.attention,
                  {
                    key: newKey("attention"),
                    type: "needs_decision",
                    note: "",
                    resolved: false,
                    originallyResolved: false,
                  },
                ],
              })
            }
          >
            Add attention item
          </Button>
          {attentionHistory.length > 0 && (
            <div className={styles.attentionHistory}>
              <strong>Resolved history</strong>
              {attentionHistory.map((item) => (
                <div key={item.key}>
                  <span>
                    {attentionTypeOptions.find(
                      ([value]) => value === item.type,
                    )?.[1] ?? item.type}
                    {item.note.trim() ? ` · ${item.note}` : ""}
                  </span>
                  {item.id && (
                    <Button
                      type="button"
                      size="x-small"
                      buttonType={ButtonType.BORDERLESS}
                      disabled={disabled}
                      onClick={() =>
                        patch({
                          attention: form.attention.map((row) =>
                            row.key === item.key
                              ? { ...row, resolved: false }
                              : row,
                          ),
                        })
                      }
                    >
                      Reopen item
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </details>

      {mode === "edit" && <details className={styles.editSection}>
        <summary>
          <span>UX Health</span>
          <small>Read only</small>
        </summary>
        <div className={styles.readOnlyNotice}>
          <strong>UX Health is managed through UX Ship Check.</strong>
          {latestAssessment ? (
            <UxHealthPresentation assessment={latestAssessment} compact showReasons={false} />
          ) : <UxHealthEmpty uxRequired={uxRequired} compact />}
          {uxRequired && onRunUxShipCheck && <div className={styles.uxHealthAction}><Button type="button" size="small" buttonType={ButtonType.SECONDARY} disabled={disabled} onClick={onRunUxShipCheck}>Run new assessment</Button></div>}
        </div>
      </details>}

      {mode === "edit" && !form.archived && onArchive && (
        <section className={`${styles.editSection} ${styles.archiveSection}`}>
          <div>
            <h2>Archive project</h2>
            <p>Remove this project from the active Projects view without deleting its data or history.</p>
          </div>
          <Button
            type="button"
            size="small"
            buttonType={ButtonType.DESTRUCTIVEOUTLINE}
            disabled={disabled}
            onClick={onArchive}
          >
            Archive project
          </Button>
        </section>
      )}

    </form>
  );
}
