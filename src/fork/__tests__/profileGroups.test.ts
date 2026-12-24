import {
  DEFAULT_LAYOUT,
  getActiveSection,
  groupSections,
  moveSection,
  normalizeLayout,
  type ProfileLayout,
  SECTION_IDS,
  toggleSection,
} from '../profile/groups'

const mine = {
  labels: null,
  posts: 0,
  authored: 1,
  reposts: 2,
  replies: 3,
  media: 4,
  videos: 5,
  likes: 6,
  feeds: 7,
  'starter-packs': 8,
  lists: 9,
}

describe('groupSections', () => {
  it('groups your own profile into four tabs', () => {
    expect(groupSections(mine).map(g => g.sections)).toEqual([
      [0, 1, 2, 3],
      [4, 5],
      [6],
      [7, 8, 9],
    ])
  })

  it("leaves out what someone else's profile doesn't have", () => {
    expect(
      groupSections({
        ...mine,
        likes: null,
        feeds: null,
        'starter-packs': null,
        lists: 6,
      }).map(g => g.sections),
    ).toEqual([[0, 1, 2, 3], [4, 5], [6]])
  })

  it('keeps the order labelers use', () => {
    expect(
      groupSections({
        labels: 0,
        lists: 1,
        posts: 2,
        authored: 3,
        reposts: 4,
        replies: 5,
        media: null,
        videos: null,
        feeds: null,
        'starter-packs': null,
        likes: null,
      }).map(g => g.sections),
    ).toEqual([[0], [1], [2, 3, 4, 5]])
  })

  it('covers every section exactly once', () => {
    const all = groupSections({...mine, labels: 10}).flatMap(g => g.sections)
    expect(all.sort((a, b) => a - b)).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ])
  })
})

describe('getActiveSection', () => {
  const group = {id: 'media', sections: [4, 5]}
  it('shows the last pick, or the first when it is gone', () => {
    expect(getActiveSection(group, {})).toBe(4)
    expect(getActiveSection(group, {media: 5})).toBe(5)
    expect(getActiveSection(group, {media: 9})).toBe(4)
  })
})

describe('custom layout', () => {
  const layout: ProfileLayout = {
    groups: [
      ['likes'],
      ['media', 'videos', 'posts', 'authored', 'reposts', 'replies'],
      ['lists', 'feeds', 'starter-packs'],
    ],
    hidden: ['media', 'feeds', 'starter-packs'],
  }

  it('uses the chosen order and leaves out hidden sections', () => {
    expect(groupSections(mine, layout).map(g => g.sections)).toEqual([
      [6],
      [5, 0, 1, 2, 3],
      [9],
    ])
  })

  it('falls back when a profile has none of the visible sections', () => {
    const onlyLikes = {
      ...layout,
      hidden: SECTION_IDS.filter(id => id !== 'likes'),
    }
    expect(
      groupSections({...mine, likes: null}, onlyLikes).length,
    ).toBeGreaterThan(0)
  })

  it('repairs what it reads and stores nothing for the default', () => {
    expect(normalizeLayout(undefined)).toBeUndefined()
    expect(normalizeLayout('x')).toBeUndefined()
    expect(normalizeLayout(DEFAULT_LAYOUT)).toBeUndefined()
    const repaired = normalizeLayout({
      groups: [['likes', 'likes', 'gone'], []],
      hidden: [...SECTION_IDS],
    })
    expect(repaired?.groups[0]).toEqual(['likes'])
    expect(repaired?.groups.flat().sort()).toEqual([...SECTION_IDS].sort())
    expect(repaired?.hidden).toEqual([])
  })

  it('moves a section within a group, out on its own, then into the next', () => {
    let l = DEFAULT_LAYOUT
    l = moveSection(l, 'videos', -1)
    expect(l.groups[1]).toEqual(['videos', 'media'])
    l = moveSection(l, 'videos', -1)
    expect(l.groups.slice(1, 3)).toEqual([['videos'], ['media']])
    l = moveSection(l, 'videos', -1)
    expect(l.groups[0]).toEqual([
      'posts',
      'authored',
      'reposts',
      'replies',
      'videos',
    ])
    l = moveSection(
      moveSection(moveSection(l, 'videos', 1), 'videos', 1),
      'videos',
      1,
    )
    expect(l).toEqual(DEFAULT_LAYOUT)
  })

  it('stops at both ends', () => {
    const l = {groups: [['posts'], ['likes']], hidden: []} as ProfileLayout
    expect(moveSection(l, 'posts', -1)).toBe(l)
    expect(moveSection(l, 'likes', 1)).toBe(l)
  })

  it('never hides the last visible section', () => {
    const l = SECTION_IDS.reduce<ProfileLayout>(toggleSection, DEFAULT_LAYOUT)
    expect(l.hidden).toHaveLength(SECTION_IDS.length - 1)
    expect(toggleSection(l, 'posts').hidden).not.toContain('posts')
  })
})
