import { Icon } from '@digicert/dcone-common-ui'
import { faLockKeyhole } from '@fortawesome/pro-regular-svg-icons'
import { faCircle } from '@fortawesome/pro-solid-svg-icons'
import styles from '../../styles/board.module.scss'

interface StatusBadgeProps {
  label: string
  foreground: string
  background: string
  locked?: boolean
  /** Visually de-emphasized treatment, e.g. for a parked/transparent status. */
  muted?: boolean
}

export function StatusBadge({ label, foreground, background, locked, muted }: StatusBadgeProps) {
  return (
    <span
      className={`${styles.statusBadge} ${muted ? styles.parkedBadge : ''}`}
      style={{ color: foreground, background }}
    >
      <Icon
        icon={locked ? faLockKeyhole : faCircle}
        className={`${styles.statusIcon} ${locked ? styles.lockedStatusIcon : ''}`}
        aria-hidden="true"
      />
      {label}
    </span>
  )
}
