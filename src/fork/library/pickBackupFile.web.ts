export function pickBackupFile(): Promise<string | null> {
  return Promise.reject(new Error('Not supported on web'))
}
