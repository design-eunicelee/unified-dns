import {
  Button,
  ButtonDropDown,
  ButtonDropDownType,
  ButtonSizeTypes,
  ButtonType,
  Icon,
} from '@digicert/dcone-common-ui'
import { faArrowUpRightFromSquare } from '@fortawesome/pro-regular-svg-icons'
import styles from '../../styles/board.module.scss'

export interface LinkListItem {
  label: string
  url: string
  type: string
}

interface LinkListProps {
  links: LinkListItem[]
  compact?: boolean
}

export function LinkList({ links, compact = false }: LinkListProps) {
  if (links.length === 0) {
    return <span className={styles.muted}>—</span>
  }

  const conceptLinks = links.filter((link) => link.label.toLowerCase().includes('concept'))
  const groupedConcepts = !compact && conceptLinks.length > 1
  const displayedLinks = groupedConcepts
    ? links.filter((link) => !link.label.toLowerCase().includes('concept'))
    : links

  const openLink = (url: string) => window.open(url, '_blank', 'noopener,noreferrer')

  return (
    <div className={compact ? styles.tableLinks : styles.links}>
      {displayedLinks.map((link) => {
        const isPrototype = link.type === 'prototype'

        if (!compact) {
          return (
            <Button
              buttonType={isPrototype ? ButtonType.PRIMARY : ButtonType.SECONDARY}
              size={ButtonSizeTypes.SMALL}
              type="button"
              rightIcon={isPrototype ? undefined : (
                <Icon size="sm" icon={faArrowUpRightFromSquare} aria-hidden="true" />
              )}
              aria-label={`${isPrototype ? 'Prototype' : link.label}, opens in a new tab`}
              onClick={() => openLink(link.url)}
              key={`${link.label}-${link.url}`}
            >
              {isPrototype ? 'Prototype' : link.label}
            </Button>
          )
        }

        return (
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${link.label}, opens in a new tab`}
            key={`${link.label}-${link.url}`}
          >
            {link.label}
            {!isPrototype && (
              <Icon size="sm" icon={faArrowUpRightFromSquare} aria-hidden="true" />
            )}
          </a>
        )
      })}
      {groupedConcepts && (
        <ButtonDropDown
          label="Concepts"
          type={ButtonDropDownType.SECONDARY}
          size="small"
          ariaLabel="Open a concept link"
          items={conceptLinks.map((concept) => ({
            key: `${concept.label}-${concept.url}`,
            label: concept.label.replace(/\s+concept$/i, ''),
            onClick: () => openLink(concept.url),
          }))}
        />
      )}
    </div>
  )
}
