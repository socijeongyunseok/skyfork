import {getActiveSection, groupSections} from '../profile/groups'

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
