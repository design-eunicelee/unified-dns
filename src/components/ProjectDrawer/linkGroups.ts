import type { LinkListItem } from '../LinkList/LinkList'

export interface LinkGroup {
  label: string
  links: LinkListItem[]
}

const GROUP_DEFS: Array<{ label: string; types: string[] }> = [
  { label: 'Design & Prototype', types: ['prototype', 'figma'] },
  { label: 'Work tracking', types: ['ux_jira', 'pm_jira', 'jira'] },
  { label: 'Research & Requirements', types: ['research', 'prd', 'documentation', 'concept'] },
  { label: 'Code', types: ['github'] },
]

/** Groups project links by purpose for the drawer's Artifacts & Links section. Empty groups are omitted. */
export function groupLinks(links: LinkListItem[]): LinkGroup[] {
  const claimed = new Set<LinkListItem>()

  const groups = GROUP_DEFS.map((def) => {
    const groupLinks = links.filter((link) => def.types.includes(link.type))
    groupLinks.forEach((link) => claimed.add(link))
    return { label: def.label, links: groupLinks }
  }).filter((group) => group.links.length > 0)

  const other = links.filter((link) => !claimed.has(link))
  if (other.length > 0) {
    groups.push({ label: 'Other', links: other })
  }

  return groups
}
