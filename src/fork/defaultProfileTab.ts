/*
 * Device-local "default profile tab" preference.
 *
 * Uses its own MMKV instance instead of `#/storage/schema` or the persisted
 * state schema, so upstream schema changes never conflict with the fork.
 */
import {useCallback} from 'react'

import {Storage, useStorage} from '#/storage'

export const FORK_DEFAULT_TABS = [
  'posts',
  'authored',
  'reposts',
  'replies',
  'media',
  'videos',
] as const

export type ForkDefaultTab = (typeof FORK_DEFAULT_TABS)[number]

type ForkPrefsSchema = {
  defaultProfileTab: ForkDefaultTab
}

export const forkPrefs = new Storage<[], ForkPrefsSchema>({id: 'fork_prefs'})

// Stable reference: `useStorage` subscribes with this array as a dependency.
const KEY: ['defaultProfileTab'] = ['defaultProfileTab']

export function normalizeDefaultTab(value: unknown): ForkDefaultTab {
  return FORK_DEFAULT_TABS.includes(value as ForkDefaultTab)
    ? (value as ForkDefaultTab)
    : 'posts'
}

export function useDefaultProfileTab() {
  const [value, setValue] = useStorage(forkPrefs, KEY)
  const set = useCallback(
    (tab: ForkDefaultTab) => setValue(normalizeDefaultTab(tab)),
    [setValue],
  )
  return [normalizeDefaultTab(value), set] as const
}
