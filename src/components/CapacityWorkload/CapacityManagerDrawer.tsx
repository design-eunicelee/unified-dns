import { useState } from 'react'
import { Button, ButtonType, Drawer, DrawerContent, DrawerFooter, DrawerHeader } from '@digicert/dcone-common-ui'
import type { DbPerson } from '../../lib/supabase/types.ts'
import { capacityForMember, formatCapacityDays, type CapacityContext, type CapacityTeamMember, type PersonLeave, type PublicHoliday } from '../../domain/capacity.ts'
import type { ProductRepository } from '../../lib/supabase/repository.ts'
import styles from '../../styles/board.module.scss'

type TeamDraft = CapacityTeamMember
type LeaveDraft = PersonLeave
type HolidayDraft = PublicHoliday
const id = () => `new-${crypto.randomUUID()}`
const same = (value: unknown) => JSON.stringify(value)
interface Props { repository: ProductRepository; open: boolean; context: CapacityContext; people: DbPerson[]; onClose: () => void; onSaved: () => Promise<void> }

export function CapacityManagerDrawer({ repository, open, context, people, onClose, onSaved }: Props) {
  const [team, setTeam] = useState<TeamDraft[]>(context.teamMembers)
  const [leaves, setLeaves] = useState<LeaveDraft[]>(context.leaves)
  const [holidays, setHolidays] = useState<HolidayDraft[]>(context.holidays)
  const [leavePeople] = useState(() => new Map(context.leaves.map((leave) => [leave.id, leave.personId])))
  const [holidayDates] = useState(() => new Map(context.holidays.map((holiday) => [holiday.id, holiday.date])))
  const [removed, setRemoved] = useState<{ team: string[]; leaves: Array<{ id: string; personId: string }>; holidays: Array<{ id: string; expectedDate: string }> }>({ team: [], leaves: [], holidays: [] })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>()
  const [personToAdd, setPersonToAdd] = useState('')
  const dirty = same({ team, leaves, holidays, removed }) !== same({ team: context.teamMembers, leaves: context.leaves, holidays: context.holidays, removed: { team: [], leaves: [], holidays: [] } })
  const close = () => { if (!dirty || window.confirm('Discard unsaved capacity changes?')) onClose() }
  const removeTeam = (member: TeamDraft) => {
    if (!window.confirm(`Remove ${member.name} from ${context.quarter.label}? Remove or reassign their project allocations first if any exist.`)) return
    setTeam((items) => items.filter((item) => item.id !== member.id))
    if (!member.id.startsWith('new-')) setRemoved((value) => ({ ...value, team: [...value.team, member.id] }))
  }
  const save = async () => {
    setSaving(true); setError(undefined)
    try {
      await repository.saveCapacityPlan(context.quarter.id, {
        teamMembers: team.map(({ personId, capacityPercent, availableFrom, availableUntil, notes, active }) => ({ personId, capacityPercent, availableFrom, availableUntil, notes, active })),
        leaves: leaves.map(({ id: leaveId, personId, startDate, endDate, note }) => ({ ...(leaveId.startsWith('new-') ? {} : { id: leaveId, expectedPersonId: leavePeople.get(leaveId) }), personId, startDate, endDate, note })),
        holidays: holidays.map(({ id: holidayId, date, name, active }) => ({ ...(holidayId.startsWith('new-') ? {} : { id: holidayId, expectedDate: holidayDates.get(holidayId) }), date, name, active })),
        removeTeamMemberIds: removed.team, removeLeaves: removed.leaves, removeHolidays: removed.holidays,
      })
      await onSaved(); onClose()
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : 'We could not save capacity changes. Check the dates, allocations, and duplicate entries, then try again.') } finally { setSaving(false) }
  }
  const addTeam = () => { const person = people.find((item) => item.id === personToAdd); if (!person) return; setTeam((items) => [...items, { id: id(), personId: person.id, name: person.name, capacityPercent: 100, availableFrom: context.quarter.startDate, availableUntil: context.quarter.endDate, notes: null, active: true }]); setPersonToAdd('') }
  const addLeave = () => people[0] && setLeaves((items) => [...items, { id: id(), personId: people[0].id, startDate: context.quarter.startDate, endDate: context.quarter.startDate, note: null }])
  const addHoliday = () => setHolidays((items) => [...items, { id: id(), date: context.quarter.startDate, name: '', active: true }])
  return <Drawer open={open} onClose={close} width="min(920px, 100vw)" header={<DrawerHeader closable onClose={close} label={`Manage team & leave · ${context.quarter.label}`} />} content={<DrawerContent className={styles.capacityManager}>
    {error && <p className={styles.capacityError}>{error}</p>}
    <section className={styles.capacitySection}>
      <div className={styles.capacityManagerHeading}><div><h2>Quarter team</h2><p>Set each designer’s availability for {context.quarter.label}.</p></div><div className={styles.capacityAddControl}><select aria-label="Person to add to quarter team" value={personToAdd} onChange={(event) => setPersonToAdd(event.target.value)}><option value="">Select a designer…</option>{people.filter((person) => person.active && !team.some((member) => member.personId === person.id)).map((person) => <option value={person.id} key={person.id}>{person.name}</option>)}</select><Button type="button" buttonType={ButtonType.SECONDARY} disabled={!personToAdd} onClick={addTeam}>Add designer</Button></div></div>
      {team.length > 0 && <div className={styles.capacityColumnLabels}><span>Designer</span><span>Capacity</span><span>Available from</span><span>Available until</span><span>Effective capacity</span><span /></div>}
      {team.map((member) => { const preview = capacityForMember(member, { ...context, teamMembers: team, leaves, holidays }); return <div className={styles.capacityEditorRow} key={member.id}><strong>{member.name}</strong><label><span>Capacity</span><input aria-label={`${member.name} capacity percentage`} type="number" min="0" max="100" value={member.capacityPercent} onChange={(event) => setTeam((items) => items.map((item) => item.id === member.id ? { ...item, capacityPercent: Number(event.target.value) } : item))} /></label><label><span>Available from</span><input type="date" value={member.availableFrom ?? ''} onChange={(event) => setTeam((items) => items.map((item) => item.id === member.id ? { ...item, availableFrom: event.target.value } : item))} /></label><label><span>Available until</span><input type="date" value={member.availableUntil ?? ''} onChange={(event) => setTeam((items) => items.map((item) => item.id === member.id ? { ...item, availableUntil: event.target.value } : item))} /></label><output>{formatCapacityDays(preview)}<small>effective</small></output><Button type="button" buttonType={ButtonType.BORDERLESS} onClick={() => removeTeam(member)}>Remove</Button></div> })}
      {team.length === 0 && <div className={styles.capacityBlankState}><strong>No designers configured</strong><span>Add a designer to begin tracking capacity for this quarter.</span></div>}
    </section>
    <section className={styles.capacitySection}>
      <div className={styles.capacityManagerHeading}><div><h2>Leave</h2><p>Only weekdays that overlap this quarter reduce capacity.</p></div><Button type="button" buttonType={ButtonType.SECONDARY} onClick={addLeave}>Add leave</Button></div>
      {leaves.map((leave) => <div className={`${styles.capacityEditorRow} ${styles.capacityLeaveRow}`} key={leave.id}><label><span>Designer</span><select value={leave.personId} onChange={(event) => setLeaves((items) => items.map((item) => item.id === leave.id ? { ...item, personId: event.target.value } : item))}>{people.map((person) => <option value={person.id} key={person.id}>{person.name}</option>)}</select></label><label><span>Start</span><input type="date" value={leave.startDate} onChange={(event) => setLeaves((items) => items.map((item) => item.id === leave.id ? { ...item, startDate: event.target.value } : item))} /></label><label><span>End</span><input type="date" value={leave.endDate} onChange={(event) => setLeaves((items) => items.map((item) => item.id === leave.id ? { ...item, endDate: event.target.value } : item))} /></label><label><span>Note</span><input value={leave.note ?? ''} onChange={(event) => setLeaves((items) => items.map((item) => item.id === leave.id ? { ...item, note: event.target.value } : item))} /></label><Button type="button" buttonType={ButtonType.BORDERLESS} onClick={() => { setLeaves((items) => items.filter((item) => item.id !== leave.id)); if (!leave.id.startsWith('new-')) setRemoved((value) => ({ ...value, leaves: [...value.leaves, { id: leave.id, personId: leavePeople.get(leave.id) ?? leave.personId }] })) }}>Remove</Button></div>)}
      {leaves.length === 0 && <p className={styles.capacitySectionHint}>No leave is recorded for this quarter.</p>}
    </section>
    <section className={styles.capacitySection}>
      <div className={styles.capacityManagerHeading}><div><h2>Public holidays</h2><p>Shared dates that reduce the whole team’s available capacity.</p></div><Button type="button" buttonType={ButtonType.SECONDARY} onClick={addHoliday}>Add holiday</Button></div>
      {holidays.map((holiday) => <div className={`${styles.capacityEditorRow} ${styles.capacityHolidayRow}`} key={holiday.id}><label><span>Date</span><input type="date" value={holiday.date} onChange={(event) => setHolidays((items) => items.map((item) => item.id === holiday.id ? { ...item, date: event.target.value } : item))} /></label><label><span>Holiday name</span><input value={holiday.name} onChange={(event) => setHolidays((items) => items.map((item) => item.id === holiday.id ? { ...item, name: event.target.value } : item))} /></label><Button type="button" buttonType={ButtonType.BORDERLESS} onClick={() => { setHolidays((items) => items.filter((item) => item.id !== holiday.id)); if (!holiday.id.startsWith('new-')) setRemoved((value) => ({ ...value, holidays: [...value.holidays, { id: holiday.id, expectedDate: holidayDates.get(holiday.id) ?? holiday.date }] })) }}>Remove</Button></div>)}
      {holidays.length === 0 && <p className={styles.capacitySectionHint}>No public holidays are recorded for this quarter.</p>}
    </section>
  </DrawerContent>} footer={<DrawerFooter><div className={styles.capacityFooterActions}><Button type="button" buttonType={ButtonType.SECONDARY} disabled={saving} onClick={close}>Cancel</Button><Button type="button" buttonType={ButtonType.PRIMARY} disabled={!dirty || saving} loading={saving} onClick={save}>Save changes</Button></div></DrawerFooter>} />
}
