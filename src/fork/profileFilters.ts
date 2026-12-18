/*
 * Fork-only profile feed filters.
 *
 * The appview has no filter for "only the author's own top-level posts" or
 * "only plain reposts", so both are derived on the client from the
 * `posts_no_replies` author feed. In the reference appview that filter returns
 * every repost plus every post that is not a reply
 * (`post.replyParent IS NULL OR type = 'repost'`), which is a superset of both
 * fork tabs.
 */
import {type FeedDescriptor} from '#/state/queries/post-feed'
import {app} from '#/lexicons'
import * as bsky from '#/types/bsky'

export const FORK_AUTHORED_FILTER = 'fork_authored'
export const FORK_REPOSTS_FILTER = 'fork_reposts'

export type ForkProfileFilter =
  typeof FORK_AUTHORED_FILTER | typeof FORK_REPOSTS_FILTER

/** The server-side filter both fork tabs are carved out of. */
export const FORK_SERVER_FILTER = 'posts_no_replies'

export function isForkProfileFilter(
  filter: string | undefined,
): filter is ForkProfileFilter {
  return filter === FORK_AUTHORED_FILTER || filter === FORK_REPOSTS_FILTER
}

function isDid(actor: string) {
  return actor.startsWith('did:')
}

function recordIsReply(record: unknown) {
  return (
    !!record &&
    typeof record === 'object' &&
    'reply' in record &&
    !!(record as {reply?: unknown}).reply
  )
}

/**
 * Own posts: written by the profile owner, not a reply, not shown because of
 * a repost or a pin. Quote posts are the author's own posts and are kept.
 */
export function isAuthoredPost(
  actor: string,
  item: app.bsky.feed.defs.FeedViewPost,
) {
  if (item.reason) return false
  if (item.reply) return false
  if (recordIsReply(item.post.record)) return false
  if (isDid(actor) && item.post.author.did !== actor) return false
  return true
}

/** Plain reposts made by the profile owner. Quote posts are not reposts. */
export function isPlainRepost(
  actor: string,
  item: app.bsky.feed.defs.FeedViewPost,
) {
  if (!bsky.isType(app.bsky.feed.defs.reasonRepost, item.reason)) return false
  if (isDid(actor) && item.reason.by.did !== actor) return false
  return true
}

export function matchesForkFilter(
  filter: ForkProfileFilter,
  actor: string,
  item: app.bsky.feed.defs.FeedViewPost,
) {
  return filter === FORK_AUTHORED_FILTER
    ? isAuthoredPost(actor, item)
    : isPlainRepost(actor, item)
}

/**
 * Feed descriptor for a fork tab. The fork filters are deliberately not added
 * to upstream's `AuthorFilter` union (several modules mirror that union), so
 * the descriptor is cast here; `createApi` routes it by `isForkProfileFilter`.
 */
export function forkFeedDescriptor(
  did: string,
  filter: ForkProfileFilter,
): FeedDescriptor {
  return `author|${did}|${filter}` as unknown as FeedDescriptor
}
