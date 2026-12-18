import {type Client} from '@atproto/lex'
import {type AtIdentifierString} from '@atproto/syntax'

import {type FeedAPI, type FeedAPIResponse} from '#/lib/api/feed/types'
import {app} from '#/lexicons'
import {
  FORK_SERVER_FILTER,
  type ForkProfileFilter,
  matchesForkFilter,
} from './profileFilters'

/** getAuthorFeed's maximum page size. Fewer round trips while scanning. */
export const SERVER_PAGE_SIZE = 100

/**
 * Upper bound on server requests behind one client page. When it is reached
 * the page is returned (possibly empty) together with the server cursor, so
 * the query still reports `hasNextPage` and the next page resumes the scan.
 */
export const MAX_REQUESTS_PER_PAGE = 20

/**
 * Author feed restricted to own posts or to plain reposts.
 *
 * A server page can contain no matching item at all (a profile that only
 * reposts has nothing for the "own posts" tab). Instead of handing an empty
 * page to the list - which would stop infinite scroll - `fetch` keeps
 * following the server cursor until it has collected enough matches, the
 * feed ends, or the per-page request budget runs out.
 */
export class ForkFilteredAuthorFeedAPI implements FeedAPI {
  client: Client
  actor: AtIdentifierString
  filter: ForkProfileFilter

  constructor({
    client,
    actor,
    filter,
  }: {
    client: Client
    actor: AtIdentifierString
    filter: ForkProfileFilter
  }) {
    this.client = client
    this.actor = actor
    this.filter = filter
  }

  private matches = (item: app.bsky.feed.defs.FeedViewPost) =>
    matchesForkFilter(this.filter, this.actor, item)

  async peekLatest(): Promise<app.bsky.feed.defs.FeedViewPost> {
    const data = await this.client.call(app.bsky.feed.getAuthorFeed, {
      actor: this.actor,
      filter: FORK_SERVER_FILTER,
      includePins: false,
      limit: 30,
    })
    // The interface promises a post, but callers already handle `undefined`
    // (an empty feed yields `data.feed[0] === undefined` upstream too).
    return data.feed.find(this.matches) as app.bsky.feed.defs.FeedViewPost
  }

  async fetch({
    cursor,
    limit,
    signal,
  }: {
    cursor: string | undefined
    limit: number
    signal?: AbortSignal
  }): Promise<FeedAPIResponse> {
    // Same threshold `useAutoPagination` uses to decide a page is too sparse.
    const wanted = Math.max(1, Math.ceil(limit / 2))
    const feed: app.bsky.feed.defs.FeedViewPost[] = []
    const seenCursors = new Set<string>()
    let nextCursor = cursor
    let requests = 0

    while (true) {
      signal?.throwIfAborted()
      const data = await this.client.call(
        app.bsky.feed.getAuthorFeed,
        {
          actor: this.actor,
          filter: FORK_SERVER_FILTER,
          includePins: false,
          cursor: nextCursor,
          limit: SERVER_PAGE_SIZE,
        },
        signal ? {signal} : undefined,
      )
      requests++
      feed.push(...data.feed.filter(this.matches))

      const serverCursor = data.cursor
      if (!serverCursor || data.feed.length === 0) {
        // End of the author feed.
        return {cursor: undefined, feed}
      }
      if (serverCursor === nextCursor || seenCursors.has(serverCursor)) {
        // A cursor that doesn't advance would loop forever.
        return {cursor: undefined, feed}
      }
      seenCursors.add(serverCursor)
      nextCursor = serverCursor

      if (feed.length >= wanted || requests >= MAX_REQUESTS_PER_PAGE) {
        return {cursor: nextCursor, feed}
      }
    }
  }
}
