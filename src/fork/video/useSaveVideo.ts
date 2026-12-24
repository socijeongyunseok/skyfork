import {useCallback} from 'react'
import {Directory, File, Paths} from 'expo-file-system'
import {AtUri} from '@atproto/syntax'

import {safeDelete} from '#/lib/media/manip'
import {Album, Asset, usePermissions} from '#/lib/media/media-library'
import {logger} from '#/logger'
import * as Toast from '#/components/Toast'
import {useForkStrings} from '../i18n'
import {mediaExtension, resolveBlobUrl} from './blob'
import {type PostMedia} from './postVideo'

const ALBUM = 'Skyfork'
const saving = new Set<string>()

async function addToLibrary(path: string) {
  const album = await Album.get(ALBUM)
  try {
    if (album) await Asset.create(path, album)
    else await Album.create(ALBUM, [path])
  } catch (e) {
    // The album can belong to a previous install, which this one can't write
    // to. The gallery itself always works.
    logger.info('fork: could not use album', {safeMessage: e})
    await Asset.create(path)
  }
}

async function save(media: PostMedia) {
  const url =
    media.kind === 'video'
      ? await resolveBlobUrl(media.author.did, media.video.cid)
      : media.url
  const name = `${media.author.handle}-${new AtUri(media.uri).rkey}`.replace(
    /[^\w.-]/g,
    '_',
  )
  const dir = new Directory(Paths.cache, `fork-video-${Date.now()}`)
  dir.create({intermediates: true})
  try {
    const downloaded = await File.downloadFileAsync(url, dir, {
      idempotent: true,
    })
    const extension = mediaExtension(
      downloaded.type,
      media.kind === 'video' ? 'mp4' : 'gif',
    )
    const file = new File(dir, `${name}.${extension}`)
    if (downloaded.uri !== file.uri) await downloaded.move(file)
    await addToLibrary(file.uri)
  } finally {
    safeDelete(dir.uri)
  }
}

export function useSaveVideo() {
  const s = useForkStrings()
  // Mounted by every post menu; only ask when something is being saved.
  const [, requestVideo, getVideo] = usePermissions({
    granularPermissions: ['video'],
    get: false,
  })
  // A GIF file counts as a photo.
  const [, requestPhoto, getPhoto] = usePermissions({
    granularPermissions: ['photo'],
    get: false,
  })

  return useCallback(
    async (media: PostMedia) => {
      const key = media.kind === 'video' ? media.video.cid : media.url
      if (saving.has(key)) return
      saving.add(key)
      const [request, get] =
        media.kind === 'video'
          ? [requestVideo, getVideo]
          : [requestPhoto, getPhoto]
      try {
        let permission = await get()
        if (!permission.granted && permission.canAskAgain) {
          permission = await request()
        }
        if (!permission.granted) {
          Toast.show(s.videoPermission, {type: 'error'})
          return
        }
        Toast.show(media.isGif ? s.gifSaving : s.videoSaving)
        await save(media)
        Toast.show(s.videoSaved, {type: 'success'})
      } catch (e) {
        logger.warn('fork: failed to save video', {safeMessage: e})
        Toast.show(media.isGif ? s.gifSaveFailed : s.videoSaveFailed, {
          type: 'error',
        })
      } finally {
        saving.delete(key)
      }
    },
    [getVideo, requestVideo, getPhoto, requestPhoto, s],
  )
}
