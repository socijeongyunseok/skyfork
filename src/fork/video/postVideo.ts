import {parseEmbedPlayerFromUrl} from '#/lib/strings/embed-player'
import {app} from '#/lexicons'
import * as bsky from '#/types/bsky'

type Post = Pick<app.bsky.feed.defs.PostView, 'uri' | 'author'> & {
  embed?: unknown
}

export type PostMedia = {
  /** Whose post the media is in: the quoted one, if it's in the quote. */
  uri: string
  author: app.bsky.feed.defs.PostView['author']
} & (
  | {kind: 'video'; isGif: boolean; video: app.bsky.embed.video.View}
  /** From Tenor or KLIPY, which posts only link to. */
  | {kind: 'gifLink'; isGif: true; url: string}
)

/** The video or GIF in a post, or else the one in the post it quotes. */
export function getPostMedia(post: Post): PostMedia | undefined {
  const {uri, author} = post
  let embed = post.embed
  let quote: unknown
  if (bsky.isType(app.bsky.embed.recordWithMedia.view, embed)) {
    quote = embed.record.record
    embed = embed.media
  } else if (bsky.isType(app.bsky.embed.record.view, embed)) {
    quote = embed.record
  }

  if (bsky.isType(app.bsky.embed.video.view, embed)) {
    const isGif = embed.presentation === 'gif'
    return {uri, author, kind: 'video', isGif, video: embed}
  }
  if (bsky.isType(app.bsky.embed.external.view, embed)) {
    const url = getGifUrl(embed.external.uri)
    if (url) return {uri, author, kind: 'gifLink', isGif: true, url}
  }
  if (bsky.isType(app.bsky.embed.record.viewRecord, quote)) {
    return getPostMedia({
      uri: quote.uri,
      author: quote.author,
      // Only the first is shown.
      embed: quote.embeds?.[0],
    })
  }
  return undefined
}

/** Where the app itself loads this GIF from. */
function getGifUrl(link: string): string | undefined {
  const params = parseEmbedPlayerFromUrl(link)
  return params?.source === 'tenor' || params?.source === 'klipy'
    ? params.playerUri
    : undefined
}
