/*
 * Device-local "default profile tab" preference. Stored with the other fork
 * settings in `./prefs`.
 */
import {useCallback} from 'react'

import {useStorage} from '#/storage'
import {forkPrefs} from './prefs'

export const FORK_DEFAULT_TABS = [
  'posts',
  'authored',
  'reposts',
  'replies',
  'media',
  'videos',
] as const

export type ForkDefaultTab = (typeof FORK_DEFAULT_TABS)[number]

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
