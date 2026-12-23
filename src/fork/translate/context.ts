/*
 * Gathers what surrounds a post (the posts it replies to, the post it quotes,
 * its link card), so the model can tell what a short post is about.
 */
import {type AtUriString} from '@atproto/syntax'

import {app} from '#/lexicons'
import * as bsky from '#/types/bsky'
import {getForkRuntime} from '../runtime'
import {type TranslationContext} from './gemini'

const PARENT_HEIGHT = 3
const MAX_CONTEXT_CHARS = 600
const TIMEOUT_MS = 4e3

function clip(text: string) {
  return text.length > MAX_CONTEXT_CHARS
    ? text.slice(0, MAX_CONTEXT_CHARS) + '…'
    : text
}

function postText(post: app.bsky.feed.defs.PostView) {
  return bsky.isType(app.bsky.feed.post, post.record) ? post.record.text : ''
}

export function contextFromThread(
  thread: app.bsky.feed.getPostThread.$OutputBody['thread'],
): TranslationContext {
  if (!bsky.isType(app.bsky.feed.defs.threadViewPost, thread)) return {}
  const context: TranslationContext = {}

  const parents: {author: string; text: string}[] = []
  let node: unknown = thread.parent
  while (
    parents.length < PARENT_HEIGHT &&
    bsky.isType(app.bsky.feed.defs.threadViewPost, node)
  ) {
    const text = postText(node.post)
    if (text) {
      parents.unshift({author: node.post.author.handle, text: clip(text)})
    }
    node = node.parent
  }
  if (parents.length) context.thread = parents

  let embed: unknown = thread.post.embed
  if (bsky.isType(app.bsky.embed.recordWithMedia.view, embed)) {
    embed = {...embed.record, $type: 'app.bsky.embed.record#view'}
  }
  if (bsky.isType(app.bsky.embed.record.view, embed)) {
    const record: unknown = embed.record
    if (
      bsky.isType(app.bsky.embed.record.viewRecord, record) &&
      bsky.isType(app.bsky.feed.post, record.value) &&
      record.value.text
    ) {
      context.quoted = {
        author: record.author.handle,
        text: clip(record.value.text),
      }
    }
  } else if (bsky.isType(app.bsky.embed.external.view, embed)) {
    if (embed.external.title) context.linkTitle = clip(embed.external.title)
  }
  return context
}

/** Never throws: a translation without context beats no translation. */
export async function fetchTranslationContext(
  uri: string,
): Promise<TranslationContext> {
  const {client} = getForkRuntime()
  if (!client || !uri.startsWith('at://')) return {}
  try {
    const res = await Promise.race([
      client.call(app.bsky.feed.getPostThread, {
        uri: uri as AtUriString,
        depth: 0,
        parentHeight: PARENT_HEIGHT,
      }),
      new Promise<undefined>(resolve =>
        setTimeout(() => resolve(undefined), TIMEOUT_MS),
      ),
    ])
    return res ? contextFromThread(res.thread) : {}
  } catch {
    return {}
  }
}
