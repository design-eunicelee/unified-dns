import { Typography } from '@digicert/dcone-common-ui'
import styles from '../../styles/board.module.scss'

interface PersonProps {
  person: { role: string; name: string }
  compact?: boolean
}

export function Person({ person, compact = false }: PersonProps) {
  const name = person.name.trim()
  const isPlaceholder = name === 'Content needs added'

  return (
    <div className={`${styles.person} ${compact ? styles.personCompact : ''}`}>
      {!name && (
        <span className={styles.avatar} aria-hidden="true">
          ?
        </span>
      )}
      <span className={styles.personMeta}>
        {!compact && (
          <Typography
            variant="text"
            textType="default"
            textSize="small"
            weight="bold"
            color="subtext"
            className={styles.sectionLabel}
          >
            {person.role}
          </Typography>
        )}
        <Typography
          variant="text"
          textType="default"
          textSize="default"
          color={name && !isPlaceholder ? 'default' : 'subtext'}
          italic={!name || isPlaceholder}
          className={`${styles.sectionText} ${isPlaceholder ? styles.placeholder : ''}`}
        >
          {name || 'Unassigned'}
        </Typography>
      </span>
    </div>
  )
}
