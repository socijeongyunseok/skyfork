/*
 * Profile tabs, grouped so the bar fits on a phone. Each group is one tab;
 * the ones with more than one section get a menu to switch between them.
 */
export const SECTION_IDS = [
  'posts',
  'authored',
  'reposts',
  'replies',
  'media',
  'videos',
  'likes',
  'feeds',
  'starter-packs',
  'lists',
] as const
export type SectionId = (typeof SECTION_IDS)[number]

/** What the user arranged. Every section is in exactly one group. */
export type ProfileLayout = {groups: SectionId[][]; hidden: SectionId[]}

export const DEFAULT_LAYOUT: ProfileLayout = {
  groups: [
    ['posts', 'authored', 'reposts', 'replies'],
    ['media', 'videos'],
    ['likes'],
    // What this person has made for others.
    ['feeds', 'starter-packs', 'lists'],
  ],
  hidden: [],
}

export type SectionIndexes = Record<string, number | null>

export type SectionGroup = {
  id: string
  /** Positions in the ungrouped list of sections. */
  sections: number[]
}

/**
 * Makes a stored layout usable: drops unknown and repeated sections, and gives
 * ones added in a later version a tab at the end. Undefined for the default.
 */
export function normalizeLayout(value: unknown): ProfileLayout | undefined {
  const {groups, hidden} = (value ?? {}) as Partial<ProfileLayout>
  if (!Array.isArray(groups) || !Array.isArray(hidden)) return undefined
  const left = new Set<SectionId>(SECTION_IDS)
  const layout = {
    groups: groups
      .map(group =>
        (Array.isArray(group) ? group : []).filter(id => left.delete(id)),
      )
      .concat([...left].map(id => [id]))
      .filter(group => group.length > 0),
    hidden: SECTION_IDS.filter(id => hidden.includes(id)),
  }
  if (layout.hidden.length === SECTION_IDS.length) layout.hidden = []
  return JSON.stringify(layout) === JSON.stringify(DEFAULT_LAYOUT)
    ? undefined
    : layout
}

/**
 * One step up or down. A section moves within its group first, then stands
 * alone as its own tab, then joins the next group over.
 */
export function moveSection(
  layout: ProfileLayout,
  id: SectionId,
  step: -1 | 1,
): ProfileLayout {
  const groups = layout.groups.map(group => [...group])
  const at = groups.findIndex(group => group.includes(id))
  const group = groups[at]
  if (!group) return layout
  const index = group.indexOf(id)
  const isAtEdge = index === (step < 0 ? 0 : group.length - 1)

  if (!isAtEdge) {
    group[index] = group[index + step]
    group[index + step] = id
  } else if (group.length > 1) {
    group.splice(index, 1)
    groups.splice(step < 0 ? at : at + 1, 0, [id])
  } else {
    const next = groups[at + step]
    if (!next) return layout
    if (step < 0) next.push(id)
    else next.unshift(id)
    groups.splice(at, 1)
  }
  return {...layout, groups}
}

/** Hides or shows a section. The last visible one can't be hidden. */
export function toggleSection(
  layout: ProfileLayout,
  id: SectionId,
): ProfileLayout {
  if (layout.hidden.includes(id)) {
    return {...layout, hidden: layout.hidden.filter(other => other !== id)}
  }
  if (layout.hidden.length >= SECTION_IDS.length - 1) return layout
  return {...layout, hidden: [...layout.hidden, id]}
}

/** Leaves out sections this profile doesn't have or the user hid. */
export function groupSections(
  indexes: SectionIndexes,
  layout?: ProfileLayout,
): SectionGroup[] {
  const {groups, hidden} = layout ?? DEFAULT_LAYOUT
  const result = [
    // Labelers only. Not up to the user: it's what those accounts are for.
    ['labels'],
    ...groups.map(group => group.filter(id => !hidden.includes(id))),
  ]
    .map(keys => ({
      id: keys[0],
      sections: keys
        .map(key => indexes[key])
        .filter((i): i is number => typeof i === 'number'),
    }))
    .filter(group => group.sections.length > 0)
  if (!layout) {
    // Labelers have their own order.
    return result.sort(
      (x, y) => Math.min(...x.sections) - Math.min(...y.sections),
    )
  }
  // Say, only likes are visible, and this is someone else's profile.
  return result.length > 0 ? result : groupSections(indexes)
}

/** The section a group shows: the one picked last, or its first. */
export function getActiveSection(
  group: SectionGroup,
  picked: Record<string, number>,
): number {
  const section = picked[group.id]
  return group.sections.includes(section) ? section : group.sections[0]
}
