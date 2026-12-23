import {app} from '#/lexicons'
import * as bsky from '#/types/bsky'

/** The video attached to a post, including next to a quote. GIFs don't count. */
export function getPostVideo(
  post: app.bsky.feed.defs.PostView,
): app.bsky.embed.video.View | undefined {
  let embed: unknown = post.embed
  if (bsky.isType(app.bsky.embed.recordWithMedia.view, embed)) {
    embed = embed.media
  }
  if (!bsky.isType(app.bsky.embed.video.view, embed)) return undefined
  return embed.presentation === 'gif' ? undefined : embed
}
