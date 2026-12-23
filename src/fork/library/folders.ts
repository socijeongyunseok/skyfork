/*
 * Bookmark folders. The bookmark API only stores which posts are saved, so
 * which folder they are in lives on this device, per account.
 */
import {useCallback, useMemo} from 'react'

import {Storage, useStorage} from '#/storage'

export type BookmarkFolder = {id: string; name: string}

export type FolderState = {
  folders: BookmarkFolder[]
  /** Post URI to the folders it is in. */
  items: Record<string, string[]>
}

export const MAX_FOLDER_NAME = 40

const EMPTY: FolderState = {folders: [], items: {}}

const store = new Storage<[string], {folders: FolderState}>({
  id: 'fork_bookmark_folders',
})

export function getFolderState(did: string): FolderState {
  return store.get([did, 'folders']) ?? EMPTY
}

export function setFolderState(did: string, state: FolderState) {
  store.set([did, 'folders'], state)
}

function cleanName(name: string) {
  return name.normalize('NFC').replace(/\s+/g, ' ').trim()
}

/** Returns the state unchanged if the name is empty or already taken. */
export function addFolder(
  state: FolderState,
  name: string,
  id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
): FolderState {
  const cleaned = cleanName(name)
  if (!cleaned || state.folders.some(f => f.name === cleaned)) return state
  return {...state, folders: [...state.folders, {id, name: cleaned}]}
}

export function renameFolder(
  state: FolderState,
  id: string,
  name: string,
): FolderState {
  const cleaned = cleanName(name)
  if (!cleaned || state.folders.some(f => f.id !== id && f.name === cleaned)) {
    return state
  }
  return {
    ...state,
    folders: state.folders.map(f => (f.id === id ? {...f, name: cleaned} : f)),
  }
}

/** Removes the folder only. The posts in it stay saved. */
export function deleteFolder(state: FolderState, id: string): FolderState {
  const items: FolderState['items'] = {}
  for (const [uri, ids] of Object.entries(state.items)) {
    const rest = ids.filter(folderId => folderId !== id)
    if (rest.length) items[uri] = rest
  }
  return {folders: state.folders.filter(f => f.id !== id), items}
}

export function setPostFolders(
  state: FolderState,
  uri: string,
  folderIds: string[],
): FolderState {
  const known = new Set(state.folders.map(f => f.id))
  const ids = [...new Set(folderIds)].filter(id => known.has(id))
  const items = {...state.items}
  if (ids.length) items[uri] = ids
  else delete items[uri]
  return {...state, items}
}

/**
 * Adds a backup to what is already here. Folders with the same name become
 * one, and nothing on the device is removed.
 */
export function mergeFolders(
  current: FolderState,
  incoming: FolderState,
): FolderState {
  let state = current
  const idMap = new Map<string, string>()
  for (const folder of incoming.folders) {
    const name = cleanName(folder.name)
    let existing = state.folders.find(f => f.name === name)
    if (!existing) {
      const taken = state.folders.some(f => f.id === folder.id)
      state = addFolder(state, name, taken ? undefined : folder.id)
      existing = state.folders.find(f => f.name === name)
    }
    if (existing) idMap.set(folder.id, existing.id)
  }
  const items = {...state.items}
  for (const [uri, ids] of Object.entries(incoming.items)) {
    const mapped = ids.flatMap(id => idMap.get(id) ?? [])
    const merged = [...new Set([...(items[uri] ?? []), ...mapped])]
    if (merged.length) items[uri] = merged
  }
  return {...state, items}
}

export function useFolderState(did: string | undefined) {
  const scope = useMemo<[string, 'folders']>(
    () => [did ?? 'signed-out', 'folders'],
    [did],
  )
  const [value] = useStorage(store, scope)
  const update = useCallback(
    (fn: (state: FolderState) => FolderState) => {
      if (did) setFolderState(did, fn(getFolderState(did)))
    },
    [did],
  )
  return [value ?? EMPTY, update] as const
}
