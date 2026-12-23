import {
  BackupFormatError,
  createBackup,
  parseBackup,
  restoreBackup,
} from '../library/backup'
import {
  addFolder,
  deleteFolder,
  type FolderState,
  getFolderState,
  mergeFolders,
  renameFolder,
  setFolderState,
  setPostFolders,
} from '../library/folders'
import {
  addEntry,
  getHistory,
  type HistoryEntry,
  MAX_HISTORY,
  mergeHistory,
  setHistory,
} from '../library/history'
import {getPostSearchText, matchesQuery} from '../library/search'

const empty: FolderState = {folders: [], items: {}}
const p1 = 'at://did:plc:a/app.bsky.feed.post/1'
const p2 = 'at://did:plc:a/app.bsky.feed.post/2'

function entry(n: number, at = n): HistoryEntry {
  return {kind: 'post', uri: `at://did:plc:a/app.bsky.feed.post/${n}`, at}
}

describe('folders', () => {
  it('ignores empty and duplicate names', () => {
    const one = addFolder(empty, '  읽을   것 ', 'a')
    expect(one.folders).toEqual([{id: 'a', name: '읽을 것'}])
    expect(addFolder(one, '읽을 것')).toBe(one)
    expect(addFolder(one, '   ')).toBe(one)
    const two = addFolder(one, '논문', 'b')
    expect(renameFolder(two, 'b', '읽을 것')).toBe(two)
    expect(renameFolder(two, 'b', '논문').folders[1].name).toBe('논문')
  })

  it('treats differently composed Hangul as the same name', () => {
    const one = addFolder(empty, '논문'.normalize('NFD'), 'a')
    expect(addFolder(one, '논문')).toBe(one)
  })

  it('drops a deleted folder from every post', () => {
    let s = addFolder(addFolder(empty, 'A', 'a'), 'B', 'b')
    s = setPostFolders(s, p1, ['a', 'b', 'unknown'])
    s = setPostFolders(s, p2, ['a'])
    expect(s.items[p1]).toEqual(['a', 'b'])
    expect(deleteFolder(s, 'a')).toEqual({
      folders: [{id: 'b', name: 'B'}],
      items: {[p1]: ['b']},
    })
  })

  it('merges a backup by folder name without losing anything', () => {
    const here = setPostFolders(addFolder(empty, '논문', 'x'), p1, ['x'])
    let backup = addFolder(addFolder(empty, '논문', 'y'), '요리', 'x')
    backup = setPostFolders(backup, p1, ['x'])
    backup = setPostFolders(backup, p2, ['y'])
    const merged = mergeFolders(here, backup)
    expect(merged.folders.map(f => f.name)).toEqual(['논문', '요리'])
    const cooking = merged.folders[1].id
    expect(cooking).not.toBe('x')
    expect(merged.items).toEqual({[p1]: ['x', cooking], [p2]: ['x']})
  })
})

describe('history', () => {
  it('moves a reopened entry to the top and caps the list', () => {
    const list = [entry(2), entry(1)]
    expect(addEntry(list, entry(1, 5))).toEqual([entry(1, 5), entry(2)])
    const full = Array.from({length: MAX_HISTORY}, (_, i) => entry(i))
    expect(addEntry(full, entry(-1))).toHaveLength(MAX_HISTORY)
  })

  it('keeps a post and its video apart', () => {
    const video = {...entry(1), kind: 'video' as const}
    expect(addEntry([entry(1)], video)).toHaveLength(2)
  })

  it('merges newest first without duplicates', () => {
    expect(mergeHistory([entry(1, 10)], [entry(1, 3), entry(2, 20)])).toEqual([
      entry(2, 20),
      entry(1, 10),
    ])
  })
})

describe('search', () => {
  it('needs every word, in any order and case', () => {
    expect(matchesQuery('Quiet Riot\n논문 초고', '초고 riot')).toBe(true)
    expect(matchesQuery('Quiet Riot', 'riot loud')).toBe(false)
    expect(matchesQuery('논문'.normalize('NFD'), '논문')).toBe(true)
  })

  it('covers the quote, link card and alt text', () => {
    const text = getPostSearchText({
      $type: 'app.bsky.feed.defs#postView',
      uri: p1,
      cid: 'c',
      indexedAt: '2026-01-01T00:00:00.000Z',
      author: {did: 'did:plc:a', handle: 'me.test', displayName: '윤석'},
      record: {$type: 'app.bsky.feed.post', text: 'body', createdAt: ''},
      embed: {
        $type: 'app.bsky.embed.recordWithMedia#view',
        media: {
          $type: 'app.bsky.embed.images#view',
          images: [{thumb: '', fullsize: '', alt: 'a red door'}],
        },
        record: {
          record: {
            $type: 'app.bsky.embed.record#viewRecord',
            uri: p2,
            cid: 'c',
            indexedAt: '',
            author: {did: 'did:plc:b', handle: 'you.test'},
            value: {
              $type: 'app.bsky.feed.post',
              text: 'quoted words',
              createdAt: '',
            },
          },
        },
      },
    } as unknown as Parameters<typeof getPostSearchText>[0])
    for (const q of ['body', '윤석', 'red door', 'quoted', 'you.test']) {
      expect(matchesQuery(text, q)).toBe(true)
    }
  })
})

describe('backup', () => {
  it('survives a round trip to an empty device', () => {
    const folders = setPostFolders(addFolder(empty, '논문', 'a'), p1, ['a'])
    setFolderState('did:plc:me', folders)
    setHistory('did:plc:me', [entry(1)])
    const raw = JSON.stringify(createBackup('did:plc:me'))
    expect(raw).not.toMatch(/apiKey/i)
    restoreBackup('did:plc:other', raw)
    expect(getFolderState('did:plc:other')).toEqual(folders)
    expect(getHistory('did:plc:other')).toEqual([entry(1)])
  })

  it('rejects other files and skips broken entries', () => {
    expect(() => parseBackup('nope')).toThrow(BackupFormatError)
    expect(() => parseBackup('{"folders":{}}')).toThrow(BackupFormatError)
    const parsed = parseBackup(
      JSON.stringify({
        format: 'skyfork-library',
        folders: {folders: [{id: 'a', name: 'A'}, {id: 1}], items: {x: ['a']}},
        history: [
          entry(1),
          {kind: 'link', uri: 'javascript:alert(1)', at: 1},
          {kind: 'post', uri: p1},
          null,
        ],
      }),
    )
    expect(parsed.folders).toEqual({
      folders: [{id: 'a', name: 'A'}],
      items: {},
    })
    expect(parsed.history).toEqual([entry(1)])
  })
})
