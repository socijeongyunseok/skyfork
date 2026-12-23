/*
 * Reading history: posts opened, videos watched and links followed. Stored on
 * this device only, per account.
 */
import {useEffect, useState} from 'react'
import {MMKV} from 'react-native-mmkv'

import {app} from '#/lexicons'
import * as bsky from '#/types/bsky'
import {isHistoryEnabled} from '../prefs'
import {getForkRuntime} from '../runtime'

export type HistoryKind = 'post' | 'video' | 'link'

export type HistoryEntry = {
  kind: HistoryKind
  /** AT URI for posts and videos, web address for links. */
  uri: string
  /** Epoch milliseconds. */
  at: number
  handle?: string
  name?: string
  text?: string
}

export const MAX_HISTORY = 1000
const MAX_TEXT = 200

const store = new MMKV({id: 'fork_history'})
// The list is re-serialized on every write, so don't re-parse it as well.
let cache: {did: string; entries: HistoryEntry[]} | undefined

export function getHistory(did: string): HistoryEntry[] {
  if (cache?.did === did) return cache.entries
  let entries: HistoryEntry[] = []
  try {
    entries = JSON.parse(store.getString(did) ?? '[]') as HistoryEntry[]
  } catch {}
  cache = {did, entries}
  return entries
}

export function setHistory(did: string, entries: HistoryEntry[]) {
  cache = {did, entries}
  store.set(did, JSON.stringify(entries))
}

/** Newest first. Opening something again moves it to the top. */
export function addEntry(
  entries: HistoryEntry[],
  entry: HistoryEntry,
): HistoryEntry[] {
  return [
    entry,
    ...entries.filter(e => e.kind !== entry.kind || e.uri !== entry.uri),
  ].slice(0, MAX_HISTORY)
}

export function mergeHistory(
  current: HistoryEntry[],
  incoming: HistoryEntry[],
): HistoryEntry[] {
  const seen = new Set<string>()
  return [...current, ...incoming]
    .sort((a, b) => b.at - a.at)
    .filter(e => {
      const key = `${e.kind}|${e.uri}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .slice(0, MAX_HISTORY)
}

function record(entry: Omit<HistoryEntry, 'at'>) {
  const {did} = getForkRuntime()
  if (!did || !isHistoryEnabled()) return
  setHistory(did, addEntry(getHistory(did), {...entry, at: Date.now()}))
}

function recordFromPost(
  kind: 'post' | 'video',
  post: app.bsky.feed.defs.PostView,
) {
  const text = bsky.isType(app.bsky.feed.post, post.record)
    ? post.record.text
    : ''
  record({
    kind,
    uri: post.uri,
    handle: post.author.handle,
    name: post.author.displayName || undefined,
    text: text.slice(0, MAX_TEXT) || undefined,
  })
}

export function recordVideoWatched(post: app.bsky.feed.defs.PostView) {
  recordFromPost('video', post)
}

export function recordLinkOpened(url: string) {
  if (/^https?:\/\//i.test(url)) record({kind: 'link', uri: url})
}

/** Records the post a thread screen was opened for, once per screen. */
export function useRecordPostOpened(
  post: app.bsky.feed.defs.PostView | undefined,
) {
  const uri = post?.uri
  useEffect(() => {
    if (post) recordFromPost('post', post)
    // Likes and replies change `post` while the thread stays open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uri])
}

export function useHistory(did: string | undefined) {
  const [entries, setEntries] = useState(() => (did ? getHistory(did) : []))
  useEffect(() => {
    if (!did) return
    setEntries(getHistory(did))
    const sub = store.addOnValueChangedListener(key => {
      if (key === did) setEntries(getHistory(did))
    })
    return () => sub.remove()
  }, [did])
  return entries
}
