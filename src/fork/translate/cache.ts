import {MMKV} from 'react-native-mmkv'

const MAX_ENTRIES = 1000

type Entry = {text: string; translation: string; sourceLanguage?: string}

const store = new MMKV({id: 'fork_translations'})

function cacheKey(uri: string, target: string, source?: string) {
  return [uri, target, source ?? 'auto'].join('|')
}

/** Keyed by post, but only valid for the same text: posts can be edited. */
export function getCachedTranslation(
  uri: string,
  text: string,
  target: string,
  source?: string,
): Entry | undefined {
  const raw = store.getString(cacheKey(uri, target, source))
  if (!raw) return undefined
  try {
    const entry = JSON.parse(raw) as Entry
    return entry.text === text ? entry : undefined
  } catch {
    return undefined
  }
}

export function setCachedTranslation(
  uri: string,
  target: string,
  source: string | undefined,
  entry: Entry,
) {
  if (store.getAllKeys().length >= MAX_ENTRIES) store.clearAll()
  store.set(cacheKey(uri, target, source), JSON.stringify(entry))
}

export function clearTranslationCache() {
  store.clearAll()
}
