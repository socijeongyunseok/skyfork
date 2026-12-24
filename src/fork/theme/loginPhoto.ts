import {Directory, File, Paths} from 'expo-file-system'
import {launchImageLibraryAsync} from 'expo-image-picker'

const DIR = 'fork-login'

/*
 * Only the file name is stored: the path to the documents folder can change
 * when the app is updated.
 */
export function getLoginPhotoUri(name: string | undefined): string | undefined {
  return name ? new File(Paths.document, DIR, name).uri : undefined
}

/** Copies a picked photo into the app. Null if the user backed out. */
export async function pickLoginPhoto(): Promise<string | null> {
  const picked = await launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.85,
  })
  if (picked.canceled) return null
  const dir = new Directory(Paths.document, DIR)
  // One photo at a time; the previous one isn't needed any more.
  if (dir.exists) dir.delete()
  dir.create({intermediates: true})
  const source = new File(picked.assets[0].uri)
  const name = `${Date.now()}${source.extension || '.jpg'}`
  await source.copy(new File(dir, name))
  return name
}
