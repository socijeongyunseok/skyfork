import {type Client} from '@atproto/lex'

import {type app} from '#/lexicons'
import {
  ForkFilteredAuthorFeedAPI,
  MAX_REQUESTS_PER_PAGE,
  SERVER_PAGE_SIZE,
} from '../ForkFilteredAuthorFeedAPI'
import {
  FORK_AUTHORED_FILTER,
  FORK_REPOSTS_FILTER,
  isAuthoredPost,
  isPlainRepost,
} from '../profileFilters'

const ME = 'did:plc:me'
const OTHER = 'did:plc:other'

type Kind = 'post' | 'quote' | 'repost' | 'reply' | 'pin'
type Item = app.bsky.feed.defs.FeedViewPost
type Filter = typeof FORK_AUTHORED_FILTER | typeof FORK_REPOSTS_FILTER

let n = 0
function item(kind: Kind): Item {
  n++
  const author = kind === 'repost' ? OTHER : ME
  const record: Record<string, unknown> = {
    $type: 'app.bsky.feed.post',
    text: kind,
    createdAt: '2026-01-01T00:00:00Z',
  }
  if (kind === 'reply') {
    record.reply = {root: {uri: 'at://a/b/c'}, parent: {uri: 'at://a/b/c'}}
  }
  if (kind === 'quote') {
    record.embed = {$type: 'app.bsky.embed.record', record: {uri: 'at://q'}}
  }
  const out: Record<string, unknown> = {
    post: {
      uri: `at://${author}/app.bsky.feed.post/${kind}${n}`,
      cid: `cid${n}`,
      author: {did: author, handle: 'x.test'},
      record,
      indexedAt: '2026-01-01T00:00:00Z',
    },
  }
  if (kind === 'repost') {
    out.reason = {
      $type: 'app.bsky.feed.defs#reasonRepost',
      by: {did: ME, handle: 'me.test'},
      indexedAt: '2026-01-01T00:00:00Z',
    }
  }
  if (kind === 'pin') out.reason = {$type: 'app.bsky.feed.defs#reasonPin'}
  if (kind === 'reply') out.reply = {root: {}, parent: {}}
  return out as unknown as Item
}

function textOf(i: Item) {
  return (i.post.record as {text?: string}).text
}

/** A fake server: `pages[i]` is what the i-th cursor returns. */
function setup(pages: Item[][], filter: Filter = FORK_AUTHORED_FILTER) {
  const call = jest.fn((_m: unknown, params: {cursor?: string}) => {
    const i = params.cursor ? Number(params.cursor) : 0
    return Promise.resolve({
      feed: pages[i] ?? [],
      cursor: i + 1 < pages.length ? String(i + 1) : undefined,
    })
  })
  const api = new ForkFilteredAuthorFeedAPI({
    client: {call} as unknown as Client,
    actor: ME,
    filter,
  })
  return {api, call}
}

describe('profile filters', () => {
  it('treats quotes as own posts and excludes replies, reposts, pins', () => {
    expect(isAuthoredPost(ME, item('post'))).toBe(true)
    expect(isAuthoredPost(ME, item('quote'))).toBe(true)
    expect(isAuthoredPost(ME, item('reply'))).toBe(false)
    expect(isAuthoredPost(ME, item('repost'))).toBe(false)
    expect(isAuthoredPost(ME, item('pin'))).toBe(false)
  })

  it('keeps only plain reposts by the profile owner', () => {
    expect(isPlainRepost(ME, item('repost'))).toBe(true)
    expect(isPlainRepost(ME, item('quote'))).toBe(false)
    expect(isPlainRepost(ME, item('post'))).toBe(false)
    expect(isPlainRepost(OTHER, item('repost'))).toBe(false)
  })
})

describe('ForkFilteredAuthorFeedAPI', () => {
  it('asks the server for posts_no_replies at the max page size', async () => {
    const {api, call} = setup([[item('post')]])
    await api.fetch({cursor: undefined, limit: 30})
    expect(call.mock.calls[0][1]).toMatchObject({
      actor: ME,
      filter: 'posts_no_replies',
      includePins: false,
      limit: SERVER_PAGE_SIZE,
    })
  })

  it('skips server pages with no matches instead of stopping', async () => {
    const reposts = () => Array.from({length: 100}, () => item('repost'))
    const {api, call} = setup([
      reposts(),
      reposts(),
      [item('post'), ...reposts()],
      [item('post')],
    ])
    const page = await api.fetch({cursor: undefined, limit: 2})
    // limit 2 -> wants 1 match; found on the third server page
    expect(page.feed.map(textOf)).toEqual(['post'])
    expect(page.cursor).toBe('3')
    expect(call).toHaveBeenCalledTimes(3)

    const next = await api.fetch({cursor: page.cursor, limit: 2})
    expect(next.feed).toHaveLength(1)
    expect(next.cursor).toBeUndefined()
  })

  it('returns an empty page with a cursor when the scan budget runs out', async () => {
    const pages = Array.from({length: MAX_REQUESTS_PER_PAGE + 5}, () => [
      item('repost'),
    ])
    const {api, call} = setup(pages)
    const page = await api.fetch({cursor: undefined, limit: 30})
    expect(page.feed).toEqual([])
    expect(page.cursor).toBe(String(MAX_REQUESTS_PER_PAGE))
    expect(call).toHaveBeenCalledTimes(MAX_REQUESTS_PER_PAGE)
  })

  it('ends the feed when the server cursor stops advancing', async () => {
    const call = jest.fn(() =>
      Promise.resolve({feed: [item('repost')], cursor: 'same'}),
    )
    const api = new ForkFilteredAuthorFeedAPI({
      client: {call} as unknown as Client,
      actor: ME,
      filter: FORK_AUTHORED_FILTER,
    })
    const page = await api.fetch({cursor: undefined, limit: 30})
    expect(page.cursor).toBeUndefined()
    expect(call).toHaveBeenCalledTimes(2)
  })

  it('collects reposts for the reposts tab', async () => {
    const {api} = setup(
      [[item('post'), item('repost'), item('quote'), item('repost')]],
      FORK_REPOSTS_FILTER,
    )
    const page = await api.fetch({cursor: undefined, limit: 30})
    expect(page.feed).toHaveLength(2)
    expect(page.feed.every(i => i.reason)).toBe(true)
  })

  it('peekLatest returns the newest matching item', async () => {
    const {api} = setup(
      [[item('repost'), item('post'), item('repost')]],
      FORK_REPOSTS_FILTER,
    )
    const latest = await api.peekLatest()
    expect(latest.reason).toBeTruthy()
  })
})
