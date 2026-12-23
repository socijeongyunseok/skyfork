/*
 * Folders and history exist only on this device, so they need a way out of it:
 * a JSON file the user keeps wherever they like. The Gemini key is left out.
 */
import {saveBytesToDisk} from '#/lib/media/manip'
import {
  type FolderState,
  getFolderState,
  mergeFolders,
  setFolderState,
} from './folders'
import {
  getHistory,
  type HistoryEntry,
  mergeHistory,
  setHistory,
} from './history'
import {pickBackupFile} from './pickBackupFile'

const FORMAT = 'skyfork-library'

type Backup = {
  format: typeof FORMAT
  version: 1
  exportedAt: string
  folders: FolderState
  history: HistoryEntry[]
}

export class BackupFormatError extends Error {}

export function createBackup(did: string, now = new Date()): Backup {
  return {
    format: FORMAT,
    version: 1,
    exportedAt: now.toISOString(),
    folders: getFolderState(did),
    history: getHistory(did),
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** The file may have been edited or be something else, so check every entry. */
export function parseBackup(raw: string): {
  folders: FolderState
  history: HistoryEntry[]
} {
  let json: unknown
  try {
    json = JSON.parse(raw)
  } catch {
    throw new BackupFormatError('Not JSON')
  }
  if (!isRecord(json) || json.format !== FORMAT || !isRecord(json.folders)) {
    throw new BackupFormatError('Not a library backup')
  }
  const {folders, items} = json.folders
  return {
    folders: {
      folders: (Array.isArray(folders) ? folders : []).filter(
        (f): f is FolderState['folders'][number] =>
          isRecord(f) && typeof f.id === 'string' && typeof f.name === 'string',
      ),
      items: Object.fromEntries(
        Object.entries(isRecord(items) ? items : {}).filter(
          (entry): entry is [string, string[]] =>
            entry[0].startsWith('at://') &&
            Array.isArray(entry[1]) &&
            entry[1].every(id => typeof id === 'string'),
        ),
      ),
    },
    history: (Array.isArray(json.history) ? json.history : []).filter(
      (e): e is HistoryEntry =>
        isRecord(e) &&
        (e.kind === 'post' || e.kind === 'video' || e.kind === 'link') &&
        typeof e.uri === 'string' &&
        (e.kind === 'link'
          ? /^https?:\/\//i.test(e.uri)
          : e.uri.startsWith('at://')) &&
        typeof e.at === 'number' &&
        [e.handle, e.name, e.text].every(
          v => v === undefined || typeof v === 'string',
        ),
    ),
  }
}

export function restoreBackup(did: string, raw: string) {
  const backup = parseBackup(raw)
  setFolderState(did, mergeFolders(getFolderState(did), backup.folders))
  setHistory(did, mergeHistory(getHistory(did), backup.history))
}

/** Resolves to false if the user backed out of the folder picker. */
export async function exportBackup(did: string) {
  const backup = createBackup(did)
  return await saveBytesToDisk(
    `skyfork-library-${backup.exportedAt.slice(0, 10)}.json`,
    new TextEncoder().encode(JSON.stringify(backup, null, 2)),
    'application/json',
  )
}

/** Resolves to false if the user backed out of the file picker. */
export async function importBackup(did: string) {
  const raw = await pickBackupFile()
  if (raw === null) return false
  restoreBackup(did, raw)
  return true
}
