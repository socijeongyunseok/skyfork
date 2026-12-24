import {File} from 'expo-file-system'

/** Resolves to the file's text, or null if the user backed out. */
export async function pickBackupFile(): Promise<string | null> {
  const picked = await File.pickFileAsync({
    mimeTypes: ['application/json', 'text/plain', 'application/octet-stream'],
  })
  return picked.canceled ? null : await picked.result.text()
}
