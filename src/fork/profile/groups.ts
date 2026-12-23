/*
 * Profile tabs, grouped so the bar fits on a phone. Each group is one tab;
 * the ones with more than one section get a menu to switch between them.
 */
const GROUPS = [
  ['labels'],
  ['posts', 'authored', 'reposts', 'replies'],
  ['media', 'videos'],
  ['likes'],
  // What this person has made for others: custom feeds, starter packs, lists.
  ['feeds', 'starter-packs', 'lists'],
]

export type SectionIndexes = Record<string, number | null>

export type SectionGroup = {
  id: string
  /** Positions in the ungrouped list of sections. */
  sections: number[]
}

/** Leaves out sections this profile doesn't have. */
export function groupSections(indexes: SectionIndexes): SectionGroup[] {
  return GROUPS.map(keys => ({
    id: keys[0],
    sections: keys
      .map(key => indexes[key])
      .filter((i): i is number => typeof i === 'number'),
  }))
    .filter(group => group.sections.length > 0)
    .sort((x, y) => Math.min(...x.sections) - Math.min(...y.sections))
}

/** The section a group shows: the one picked last, or its first. */
export function getActiveSection(
  group: SectionGroup,
  picked: Record<string, number>,
): number {
  const section = picked[group.id]
  return group.sections.includes(section) ? section : group.sections[0]
}
