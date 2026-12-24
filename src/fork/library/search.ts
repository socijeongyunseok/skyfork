import {app} from '#/lexicons'
import * as bsky from '#/types/bsky'

function normalize(text: string) {
  return text.normalize('NFC').toLowerCase()
}

/** Every word of the query has to appear, in any order. */
export function matchesQuery(haystack: string, query: string) {
  const text = normalize(haystack)
  return normalize(query)
    .split(/\s+/)
    .filter(Boolean)
    .every(word => text.includes(word))
}

function embedText(embed: unknown): string[] {
  if (bsky.isType(app.bsky.embed.recordWithMedia.view, embed)) {
    return [
      ...embedText(embed.media),
      ...embedText({...embed.record, $type: 'app.bsky.embed.record#view'}),
    ]
  }
  if (bsky.isType(app.bsky.embed.images.view, embed)) {
    return embed.images.map(img => img.alt)
  }
  if (bsky.isType(app.bsky.embed.video.view, embed)) {
    return [embed.alt ?? '']
  }
  if (bsky.isType(app.bsky.embed.external.view, embed)) {
    const {title, description, uri} = embed.external
    return [title, description, uri]
  }
  if (bsky.isType(app.bsky.embed.record.view, embed)) {
    const record: unknown = embed.record
    if (bsky.isType(app.bsky.embed.record.viewRecord, record)) {
      return [
        record.author.handle,
        record.author.displayName ?? '',
        bsky.isType(app.bsky.feed.post, record.value) ? record.value.text : '',
      ]
    }
  }
  return []
}

/** What a saved post can be found by: text, author, quote, link, alt text. */
export function getPostSearchText(post: app.bsky.feed.defs.PostView) {
  return [
    bsky.isType(app.bsky.feed.post, post.record) ? post.record.text : '',
    post.author.handle,
    post.author.displayName ?? '',
    ...embedText(post.embed),
  ].join('\n')
}
